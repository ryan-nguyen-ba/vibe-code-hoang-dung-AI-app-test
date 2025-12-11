/**
 * Word Parser Service
 * Parse Word DOCX files to extract text content
 */

/**
 * Parse Word DOCX from base64 string
 * @param {string} base64Data - Base64 encoded DOCX data
 * @returns {Promise<string>} - Extracted text content
 */
async function parseWord(base64Data) {
  try {
    // Use mammoth library for DOCX
    const mammoth = require('mammoth');

    if (!base64Data || base64Data.length === 0) {
      throw new Error('Base64 data is empty');
    }

    // Convert base64 to buffer
    let buffer;
    try {
      buffer = Buffer.from(base64Data, 'base64');
    } catch (bufferError) {
      console.error('Error converting base64 to buffer:', bufferError);
      throw new Error('Invalid base64 data format');
    }

    if (!buffer || buffer.length === 0) {
      throw new Error('Buffer is empty after conversion');
    }
    
    console.log(`📄 Parsing Word file, buffer size: ${buffer.length} bytes`);
    
    // Parse DOCX with options
    const result = await mammoth.extractRawText({ 
      buffer: buffer 
    });
    
    // Extract text
    const text = result.value || '';
    
    // Check for warnings
    if (result.messages && result.messages.length > 0) {
      console.warn('Word parsing warnings:', result.messages);
    }
    
    if (!text || text.trim().length === 0) {
      throw new Error('Word file không chứa text hoặc file bị lỗi. File có thể là file rỗng hoặc chỉ chứa hình ảnh.');
    }
    
    console.log(`✅ Successfully parsed Word file, extracted ${text.length} characters`);
    return text;
  } catch (error) {
    console.error('❌ Error parsing Word file:', error);
    
    // Check if it's a require error
    if (error.code === 'MODULE_NOT_FOUND') {
      throw new Error('Word parsing library chưa được cài đặt. Vui lòng chạy: npm install mammoth');
    }
    
    // Check if it's a file format error
    if (error.message && error.message.includes('Invalid')) {
      throw new Error('File không phải là định dạng DOCX hợp lệ. Vui lòng kiểm tra lại file.');
    }
    
    throw new Error('Không thể đọc nội dung Word file: ' + (error.message || 'Unknown error'));
  }
}

/**
 * Parse old DOC format (requires additional library)
 * For now, we'll throw an error asking user to convert to DOCX
 */
async function parseOldDoc(base64Data) {
  throw new Error('Định dạng DOC (Word 97-2003) không được hỗ trợ. Vui lòng chuyển đổi file sang DOCX hoặc PDF.');
}

module.exports = {
  parseWord,
  parseOldDoc,
};

