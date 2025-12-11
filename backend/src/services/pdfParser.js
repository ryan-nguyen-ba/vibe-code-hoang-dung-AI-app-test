/**
 * PDF Parser Service
 * Parse PDF files to extract text content
 */

/**
 * Parse PDF from base64 string
 * @param {string} base64Data - Base64 encoded PDF data
 * @returns {Promise<string>} - Extracted text content
 */
async function parsePDF(base64Data) {
  try {
    // Use pdf-parse library
    const pdfParse = require('pdf-parse');

    // Convert base64 to buffer
    const buffer = Buffer.from(base64Data, 'base64');
    
    // Parse PDF
    const data = await pdfParse(buffer);
    
    // Extract text
    const text = data.text || '';
    
    if (!text || text.trim().length === 0) {
      throw new Error('PDF không chứa text hoặc là PDF dạng hình ảnh (scanned PDF)');
    }
    
    return text;
  } catch (error) {
    console.error('Error parsing PDF:', error);
    
    // Check if it's a require error
    if (error.code === 'MODULE_NOT_FOUND') {
      throw new Error('PDF parsing library chưa được cài đặt. Vui lòng chạy: npm install pdf-parse');
    }
    
    throw new Error('Không thể đọc nội dung PDF: ' + (error.message || 'Unknown error'));
  }
}

module.exports = {
  parsePDF,
};

