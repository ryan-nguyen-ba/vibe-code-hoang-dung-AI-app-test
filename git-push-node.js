#!/usr/bin/env node

/**
 * Script để commit và push code lên GitHub sử dụng isomorphic-git
 * Tránh vấn đề với xcode-select
 */

const git = require('isomorphic-git');
const http = require('isomorphic-git/http/node');
const fs = require('fs');
const path = require('path');

const REPO_DIR = '/Users/baquangnguyen/Cursor/AI_new_test';
const GITHUB_REPO = 'https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test.git';

async function main() {
  console.log('╔═══════════════════════════════════════════════════╗');
  console.log('║   🚀 Commit và Push Code Lên GitHub              ║');
  console.log('╚═══════════════════════════════════════════════════╝');
  console.log('');
  console.log(`📍 Repository: ${GITHUB_REPO}`);
  console.log(`📂 Thư mục: ${REPO_DIR}`);
  console.log('');

  try {
    // Cấu hình remote
    console.log('🔗 Cấu hình remote repository...');
    try {
      await git.setRemote({
        fs,
        dir: REPO_DIR,
        remote: 'origin',
        url: GITHUB_REPO,
        force: true
      });
      console.log('✅ Đã cấu hình remote');
    } catch (error) {
      console.log('ℹ️  Remote đã được cấu hình');
    }

    // Thêm tất cả files
    console.log('');
    console.log('📝 Đang thêm files...');
    const files = await git.statusMatrix({
      fs,
      dir: REPO_DIR
    });

    let hasChanges = false;
    for (const [filepath, headStatus, workdirStatus, stageStatus] of files) {
      // Skip .git directory and node_modules
      if (filepath.includes('.git/') || filepath.includes('node_modules/')) {
        continue;
      }

      if (headStatus !== workdirStatus || stageStatus !== 1) {
        hasChanges = true;
        try {
          await git.add({
            fs,
            dir: REPO_DIR,
            filepath: filepath
          });
        } catch (error) {
          console.log(`⚠️  Bỏ qua file: ${filepath}`);
        }
      }
    }

    if (!hasChanges) {
      console.log('ℹ️  Không có thay đổi để commit');
      console.log('💡 Có thể đã commit rồi, đang thử push...');
    } else {
      // Commit
      console.log('');
      console.log('💾 Đang tạo commit...');
      const sha = await git.commit({
        fs,
        dir: REPO_DIR,
        author: {
          name: 'Ryan Nguyen Ba',
          email: 'ryan.nguyen.ba@github.com'
        },
        message: `Initial commit: AI Content Management Application

- Backend với Express.js và MongoDB
- Frontend với React và Vite
- AI services (OpenAI, Gemini)
- Content planning và scheduling features
- Idea generation và content brief management`
      });
      console.log(`✅ Đã commit thành công! (${sha.substring(0, 7)})`);
    }

    // Push
    console.log('');
    console.log('🚀 Đang push lên GitHub...');
    console.log('');
    console.log('💡 LƯU Ý: Bạn cần cung cấp GitHub credentials:');
    console.log('   - Username: ryan-nguyen-ba');
    console.log('   - Password: Personal Access Token');
    console.log('');
    console.log('📖 Tạo token tại: https://github.com/settings/tokens');
    console.log('');

    // Read credentials from environment or prompt
    const username = process.env.GITHUB_USERNAME || 'ryan-nguyen-ba';
    const token = process.env.GITHUB_TOKEN;

    if (!token) {
      console.log('❌ Chưa có GitHub token!');
      console.log('');
      console.log('💡 Cách 1: Set environment variable:');
      console.log('   export GITHUB_TOKEN=your_token_here');
      console.log('   node git-push-node.js');
      console.log('');
      console.log('💡 Cách 2: Sử dụng git command line:');
      console.log('   git push -u origin main');
      console.log('');
      process.exit(1);
    }

    await git.push({
      fs,
      http,
      dir: REPO_DIR,
      remote: 'origin',
      ref: 'main',
      onAuth: () => ({ username, password: token }),
      onAuthFailure: () => {
        console.log('❌ Xác thực thất bại!');
        console.log('💡 Kiểm tra lại token hoặc quyền truy cập');
        process.exit(1);
      },
      onAuthSuccess: () => {
        console.log('✅ Xác thực thành công!');
      }
    });

    console.log('');
    console.log('╔═══════════════════════════════════════════════════╗');
    console.log('║   ✅ ĐÃ PUSH CODE LÊN GITHUB THÀNH CÔNG!        ║');
    console.log('╚═══════════════════════════════════════════════════╝');
    console.log('');
    console.log('📍 Xem code tại:');
    console.log('   https://github.com/ryan-nguyen-ba/vibe-code-hoang-dung-AI-app-test');
    console.log('');

  } catch (error) {
    console.error('');
    console.error('❌ Lỗi:', error.message);
    console.error('');
    console.error('💡 Thử các cách sau:');
    console.error('   1. Sử dụng git command line:');
    console.error('      git push -u origin main');
    console.error('   2. Hoặc chạy script:');
    console.error('      ./commit-and-push.sh');
    console.error('');
    process.exit(1);
  }
}

main();





