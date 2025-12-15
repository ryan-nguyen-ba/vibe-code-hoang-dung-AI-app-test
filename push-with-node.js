const git = require('isomorphic-git');
const http = require('isomorphic-git/http/node');
const fs = require('fs');
const path = require('path');

const REPO_URL = 'https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test.git';
const DIR = process.cwd();

// Get token from environment or prompt
const TOKEN = process.env.GITHUB_TOKEN || process.argv[2];

if (!TOKEN) {
  console.log('');
  console.log('❌ Cần Personal Access Token!');
  console.log('');
  console.log('📖 Cách tạo token:');
  console.log('   1. Vào: https://github.com/settings/tokens');
  console.log('   2. Click "Generate new token (classic)"');
  console.log('   3. Chọn quyền: repo (full control)');
  console.log('   4. Copy token');
  console.log('');
  console.log('💡 Chạy lại với token:');
  console.log('   node push-with-node.js YOUR_TOKEN_HERE');
  console.log('');
  console.log('   Hoặc set environment variable:');
  console.log('   GITHUB_TOKEN=your_token node push-with-node.js');
  console.log('');
  process.exit(1);
}

async function main() {
  console.log('');
  console.log('╔═══════════════════════════════════════════════════╗');
  console.log('║   🚀 Push Code Lên GitHub (Node.js)              ║');
  console.log('╚═══════════════════════════════════════════════════╝');
  console.log('');
  console.log('📍 Repository:', REPO_URL);
  console.log('📂 Directory:', DIR);
  console.log('');

  try {
    // Check if .git exists
    const gitDir = path.join(DIR, '.git');
    if (!fs.existsSync(gitDir)) {
      console.log('📦 Khởi tạo Git repository...');
      await git.init({ fs, dir: DIR });
      console.log('✅ Đã khởi tạo Git repository');
    } else {
      console.log('✅ Git repository đã tồn tại');
    }

    // Configure git
    console.log('⚙️  Cấu hình Git...');
    await git.setConfig({
      fs,
      dir: DIR,
      path: 'user.name',
      value: 'Ryan Nguyen Ba'
    });
    await git.setConfig({
      fs,
      dir: DIR,
      path: 'user.email',
      value: 'ryan.nguyen.ba@github.com'
    });

    // Add remote
    console.log('🔗 Cấu hình remote...');
    try {
      await git.addRemote({
        fs,
        dir: DIR,
        remote: 'origin',
        url: REPO_URL
      });
    } catch (e) {
      // Remote might already exist
      await git.deleteRemote({ fs, dir: DIR, remote: 'origin' }).catch(() => {});
      await git.addRemote({
        fs,
        dir: DIR,
        remote: 'origin',
        url: REPO_URL
      });
    }
    console.log('✅ Đã cấu hình remote');

    // Get list of files to add
    console.log('📝 Thêm files...');
    const files = await getFilesToAdd(DIR);
    
    for (const file of files) {
      try {
        await git.add({ fs, dir: DIR, filepath: file });
      } catch (e) {
        // Ignore errors for individual files
      }
    }
    console.log(`✅ Đã thêm ${files.length} files`);

    // Check status
    const status = await git.statusMatrix({ fs, dir: DIR });
    const staged = status.filter(([_, h, w, i]) => h !== i);
    
    if (staged.length === 0) {
      console.log('⚠️  Không có thay đổi để commit');
    } else {
      // Commit
      console.log('💾 Commit...');
      const sha = await git.commit({
        fs,
        dir: DIR,
        message: 'Initial commit: AI Content Management Application with Content Plan feature',
        author: {
          name: 'Ryan Nguyen Ba',
          email: 'ryan.nguyen.ba@github.com'
        }
      });
      console.log('✅ Đã commit:', sha.substring(0, 7));
    }

    // Push
    console.log('🚀 Push lên GitHub...');
    
    // Đảm bảo branch tồn tại
    let currentBranch = await git.currentBranch({ fs, dir: DIR, fullname: false });
    if (!currentBranch) {
      // Nếu chưa có branch, dùng master
      currentBranch = 'master';
      await git.branch({ fs, dir: DIR, ref: currentBranch });
    }
    
    const pushResult = await git.push({
      fs,
      http,
      dir: DIR,
      remote: 'origin',
      ref: currentBranch,
      remoteRef: 'refs/heads/main',
      force: true,
      onAuth: () => ({
        username: TOKEN,
        password: 'x-oauth-basic'
      }),
      onAuthFailure: () => {
        console.log('❌ Xác thực thất bại. Kiểm tra token.');
        return { cancel: true };
      }
    });

    if (pushResult.ok) {
      console.log('');
      console.log('╔═══════════════════════════════════════════════════╗');
      console.log('║   ✅ ĐÃ PUSH CODE LÊN GITHUB THÀNH CÔNG!        ║');
      console.log('╚═══════════════════════════════════════════════════╝');
      console.log('');
      console.log('📍 Xem code tại:');
      console.log('   https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test');
      console.log('');
    } else {
      console.log('');
      console.log('❌ Push thất bại');
      console.log('Errors:', pushResult.error);
    }

  } catch (error) {
    console.error('');
    console.error('❌ Lỗi:', error.message);
    console.error('');
    
    if (error.message.includes('401') || error.message.includes('403')) {
      console.log('💡 Token không hợp lệ hoặc không có quyền.');
      console.log('   Tạo token mới tại: https://github.com/settings/tokens');
      console.log('   Chọn quyền: repo (full control)');
    }
  }
}

async function getFilesToAdd(dir) {
  const files = [];
  const gitignore = getGitignorePatterns(dir);
  
  function walk(currentDir, prefix = '') {
    const entries = fs.readdirSync(currentDir, { withFileTypes: true });
    
    for (const entry of entries) {
      const fullPath = path.join(currentDir, entry.name);
      const relativePath = prefix ? `${prefix}/${entry.name}` : entry.name;
      
      // Skip .git and node_modules
      if (entry.name === '.git' || entry.name === 'node_modules') continue;
      
      // Skip files matching gitignore patterns
      if (shouldIgnore(relativePath, gitignore)) continue;
      
      if (entry.isDirectory()) {
        walk(fullPath, relativePath);
      } else {
        files.push(relativePath);
      }
    }
  }
  
  walk(dir);
  return files;
}

function getGitignorePatterns(dir) {
  const gitignorePath = path.join(dir, '.gitignore');
  if (!fs.existsSync(gitignorePath)) return [];
  
  const content = fs.readFileSync(gitignorePath, 'utf8');
  return content.split('\n')
    .map(line => line.trim())
    .filter(line => line && !line.startsWith('#'));
}

function shouldIgnore(filePath, patterns) {
  for (const pattern of patterns) {
    if (pattern.endsWith('/')) {
      // Directory pattern
      if (filePath.startsWith(pattern) || filePath.includes('/' + pattern)) {
        return true;
      }
    } else if (pattern.startsWith('*.')) {
      // Extension pattern
      const ext = pattern.substring(1);
      if (filePath.endsWith(ext)) {
        return true;
      }
    } else if (pattern.includes('*')) {
      // Glob pattern - simple check
      const regex = new RegExp(pattern.replace(/\*/g, '.*'));
      if (regex.test(filePath)) {
        return true;
      }
    } else {
      // Exact match or anywhere match
      if (filePath === pattern || filePath.includes('/' + pattern) || filePath.startsWith(pattern + '/')) {
        return true;
      }
    }
  }
  return false;
}

main();





