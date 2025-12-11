import React, { useState, useEffect } from 'react';
import { FileText, Plus, Search, Filter, X, Calendar, User, Tag, Loader2, Trash2, Edit2, Sparkles } from 'lucide-react';
import { documentAPI } from '../services/api';
import api from '../services/api';
import { useDarkMode } from '../context/DarkModeContext';
import DocumentUpload from '../components/DocumentUpload';
import DocumentCard from '../components/DocumentCard';
import DocumentForm from '../components/DocumentForm';
import { cn } from '../lib/utils';

const DocumentsManagement = () => {
  const { isDark } = useDarkMode();
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAuthor, setSelectedAuthor] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [availableAuthors, setAvailableAuthors] = useState([]);
  const [availableTags, setAvailableTags] = useState([]);
  
  // UI states
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [showFormDialog, setShowFormDialog] = useState(false);
  const [editingDocument, setEditingDocument] = useState(null);
  const [showSearchDialog, setShowSearchDialog] = useState(false);
  const [similarityResults, setSimilarityResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [similarityQuery, setSimilarityQuery] = useState('');

  useEffect(() => {
    fetchDocuments();
  }, [selectedAuthor, selectedTag]);

  useEffect(() => {
    extractFilters();
  }, [documents]);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError(''); // Clear error before fetching
      const params = {};
      if (searchQuery) params.search = searchQuery;
      if (selectedAuthor) params.author = selectedAuthor;
      if (selectedTag) params.tags = selectedTag;
      
      const response = await documentAPI.getAll(params);
      if (response.success) {
        setDocuments(response.data || []);
        setError(''); // Clear any previous errors on success
      } else {
        setError(response.error || 'Không thể tải danh sách tài liệu');
      }
    } catch (err) {
      // Only set error if it's a real error (not just empty response)
      if (err.message && err.message !== 'Đã có lỗi xảy ra') {
        setError(err.message || 'Không thể tải danh sách tài liệu');
      }
    } finally {
      setLoading(false);
    }
  };

  const extractFilters = () => {
    const authors = [...new Set(documents.map(doc => doc.author).filter(Boolean))].sort();
    const tags = [...new Set(documents.flatMap(doc => doc.tags || []))].sort();
    setAvailableAuthors(authors);
    setAvailableTags(tags);
  };

  const handleUpload = async (file, progressCallback) => {
    try {
      console.log('🚀 Starting file upload:', {
        name: file.name,
        size: file.size,
        type: file.type
      });
      
      progressCallback(10);
      
      // Check file size (max 10MB)
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (file.size > maxSize) {
        progressCallback(50);
        throw new Error('File quá lớn. Kích thước tối đa là 10MB.');
      }

      // Check file type
      const allowedTypes = [
        'text/plain',
        'text/markdown',
        'text/md',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      ];
      
      const fileExtension = file.name.split('.').pop()?.toLowerCase();
      const allowedExtensions = ['txt', 'md', 'pdf', 'doc', 'docx'];
      
      if (!allowedExtensions.includes(fileExtension) && !allowedTypes.includes(file.type)) {
        progressCallback(50);
        throw new Error('Định dạng file không được hỗ trợ. Chỉ chấp nhận: TXT, MD, PDF, DOC, DOCX');
      }

      progressCallback(20);
      
      // Read file content based on type
      let text = '';
      
      if (fileExtension === 'txt' || fileExtension === 'md' || file.type.startsWith('text/')) {
        // Text files - can read directly
        progressCallback(30);
        text = await file.text();
        progressCallback(60);
      } else if (fileExtension === 'pdf') {
        // PDF files - convert to base64 and send to backend for parsing
        progressCallback(30);
        const arrayBuffer = await file.arrayBuffer();
        
        // Convert ArrayBuffer to base64 (handle large files)
        // Update progress during conversion for large files
        const bytes = new Uint8Array(arrayBuffer);
        let binary = '';
        const chunkSize = 8192; // Process in chunks to avoid stack overflow
        const totalChunks = Math.ceil(bytes.length / chunkSize);
        
        for (let i = 0; i < bytes.length; i += chunkSize) {
          const chunk = bytes.subarray(i, i + chunkSize);
          binary += String.fromCharCode.apply(null, chunk);
          
          // Update progress during conversion (30-40%)
          if (totalChunks > 10) {
            const conversionProgress = 30 + Math.floor((i / bytes.length) * 10);
            progressCallback(conversionProgress);
          }
        }
        const base64 = btoa(binary);
        
        // Send PDF to backend for parsing
        progressCallback(40);
        try {
          // Use the same api instance as documentAPI to ensure consistent config
          progressCallback(45);
          
          console.log('📤 Sending PDF to backend for parsing...', {
            fileName: file.name,
            fileSize: file.size,
            base64Length: base64.length
          });
          
          // Track upload progress
          let uploadProgress = 45;
          const parseResponse = await api.post('/documents/parse-pdf', {
            file_name: file.name,
            file_data: base64,
          }, {
            timeout: 120000, // 120 seconds timeout for PDF parsing (increased for large files)
            onUploadProgress: (progressEvent) => {
              if (progressEvent.total) {
                const percentCompleted = Math.round((progressEvent.loaded * 10) / progressEvent.total);
                uploadProgress = 45 + percentCompleted; // 45-55% for upload
                progressCallback(uploadProgress);
              }
            },
          });
          
          console.log('📥 Received PDF parse response:', parseResponse.data);
          progressCallback(55);
          
          if (parseResponse.data && parseResponse.data.success) {
            text = parseResponse.data.data?.text || '';
            console.log('✅ PDF parsed successfully, extracted text length:', text.length);
            progressCallback(60);
          } else {
            const errorMsg = parseResponse.data?.error || 'Không thể đọc nội dung PDF';
            console.error('❌ PDF parse failed:', errorMsg);
            progressCallback(50);
            throw new Error(errorMsg);
          }
        } catch (parseError) {
          console.error('❌ PDF parsing error:', parseError);
          console.error('Error details:', {
            message: parseError.message,
            response: parseError.response?.data,
            status: parseError.response?.status,
            request: parseError.request ? 'Request made but no response' : null
          });
          
          let errorMessage = 'Không thể đọc nội dung PDF.';
          
          if (parseError.response) {
            // Server responded with error
            errorMessage = parseError.response.data?.error || 
                          parseError.response.data?.message || 
                          `Lỗi server: ${parseError.response.status}`;
          } else if (parseError.request) {
            // Request was made but no response received
            errorMessage = 'Không thể kết nối đến server để parse PDF. Vui lòng kiểm tra backend có đang chạy không.';
          } else if (parseError.message) {
            // Error in request setup
            errorMessage = parseError.message;
          }
          
          // Update progress to show error state before throwing
          progressCallback(50);
          throw new Error(errorMessage);
        }
      } else if (fileExtension === 'doc' || fileExtension === 'docx') {
        // Word files - convert to base64 and send to backend for parsing
        progressCallback(30);
        console.log(`📄 Processing Word file: ${file.name}, size: ${file.size} bytes`);
        
        const arrayBuffer = await file.arrayBuffer();
        
        // Convert ArrayBuffer to base64 (handle large files)
        // Update progress during conversion for large files
        const bytes = new Uint8Array(arrayBuffer);
        let binary = '';
        const chunkSize = 8192; // Process in chunks to avoid stack overflow
        const totalChunks = Math.ceil(bytes.length / chunkSize);
        
        for (let i = 0; i < bytes.length; i += chunkSize) {
          const chunk = bytes.subarray(i, i + chunkSize);
          binary += String.fromCharCode.apply(null, chunk);
          
          // Update progress during conversion (30-40%)
          if (totalChunks > 10) {
            const conversionProgress = 30 + Math.floor((i / bytes.length) * 10);
            progressCallback(conversionProgress);
          }
        }
        const base64 = btoa(binary);
        
        console.log(`📤 Converted to base64, length: ${base64.length} characters`);
        
        // Send Word file to backend for parsing
        progressCallback(40);
        try {
          // Use the same api instance as documentAPI to ensure consistent config
          progressCallback(45);
          
          console.log(`📡 Sending Word file to backend for parsing...`);
          
          // Track upload progress
          let uploadProgress = 45;
          const parseResponse = await api.post('/documents/parse-word', {
            file_name: file.name,
            file_data: base64,
            file_type: file.type,
          }, {
            timeout: 120000, // 120 seconds timeout for Word parsing (increased for large files)
            onUploadProgress: (progressEvent) => {
              if (progressEvent.total) {
                const percentCompleted = Math.round((progressEvent.loaded * 10) / progressEvent.total);
                uploadProgress = 45 + percentCompleted; // 45-55% for upload
                progressCallback(uploadProgress);
              }
            },
          });
          
          progressCallback(55);
          console.log(`📥 Received response from backend:`, parseResponse.data);
          
          if (parseResponse.data && parseResponse.data.success) {
            text = parseResponse.data.data?.text || '';
            if (!text || text.trim().length === 0) {
              throw new Error('File Word không chứa text hoặc file rỗng');
            }
            console.log(`✅ Successfully parsed Word file, extracted ${text.length} characters`);
            progressCallback(60);
          } else {
            const errorMsg = parseResponse.data?.error || 'Không thể đọc nội dung Word file';
            console.error('❌ Backend returned error:', errorMsg);
            throw new Error(errorMsg);
          }
        } catch (parseError) {
          console.error('Word parsing error:', parseError);
          
          let errorMessage = 'Không thể đọc nội dung Word file.';
          
          if (parseError.response) {
            // Server responded with error
            errorMessage = parseError.response.data?.error || 
                          parseError.response.data?.message || 
                          `Lỗi server: ${parseError.response.status}`;
          } else if (parseError.request) {
            // Request was made but no response received
            errorMessage = 'Không thể kết nối đến server để parse Word file. Vui lòng kiểm tra backend có đang chạy không.';
          } else if (parseError.message) {
            // Error in request setup
            errorMessage = parseError.message;
          }
          
          // Update progress to show error state before throwing
          progressCallback(50);
          throw new Error(errorMessage);
        }
      } else {
        // Try to read as text anyway
        progressCallback(30);
        try {
          text = await file.text();
          progressCallback(60);
        } catch (readError) {
          progressCallback(50);
          throw new Error('Không thể đọc nội dung file. Vui lòng sử dụng file TXT, MD hoặc PDF.');
        }
      }

      if (!text || text.trim().length === 0) {
        progressCallback(50);
        throw new Error('File rỗng hoặc không thể đọc được nội dung.');
      }

      // For text files, we're already at 60% after reading
      // For PDF/Word files, we're at 60% after parsing
      // So set to 65% here to continue progress
      progressCallback(65);

      // Create document with extracted content
      // Metadata (author, published_date, tags) can be added later via edit form
      const documentData = {
        title: file.name.replace(/\.[^/.]+$/, ''),
        content: text,
        file_name: file.name,
        file_size: file.size,
        file_type: file.type || `application/${fileExtension}`,
        author: '', // User can edit later to add author
        published_date: new Date().toISOString(), // Default to current date
        tags: [], // User can edit later to add tags
      };

      progressCallback(70);
      console.log('📤 Creating document in database...');
      
      try {
        const response = await documentAPI.create(documentData);
        
        if (response.success) {
          progressCallback(90);
          // Small delay to show 90% before completing
          await new Promise(resolve => setTimeout(resolve, 300));
          progressCallback(100);
          console.log('✅ Document created successfully');
          setSuccess('Tải tài liệu thành công! Bạn có thể chỉnh sửa để thêm thông tin tác giả và chủ đề.');
          setTimeout(() => setSuccess(''), 5000);
          fetchDocuments();
          // Close dialog after success
          setTimeout(() => {
            setShowUploadDialog(false);
          }, 1000);
        } else {
          throw new Error(response.error || 'Không thể tạo tài liệu');
        }
      } catch (createError) {
        console.error('Error creating document:', createError);
        progressCallback(75);
        throw createError;
      }
    } catch (err) {
      console.error('❌ Upload error:', err);
      console.error('Error stack:', err.stack);
      
      // Better error messages
      let errorMessage = 'Không thể tải tài liệu';
      
      if (err.response) {
        // Server responded with error
        errorMessage = err.response.data?.error || err.response.data?.message || `Lỗi server: ${err.response.status}`;
        console.error('Server error response:', err.response.data);
      } else if (err.request) {
        // Request was made but no response received
        errorMessage = 'Không thể kết nối đến server. Vui lòng kiểm tra backend có đang chạy không.';
        console.error('No response from server. Request:', err.request);
      } else if (err.message) {
        // Error in request setup
        errorMessage = err.message;
      }
      
      // Update progress to show error state (keep at current level or set to 50% if unknown)
      progressCallback(50);
      
      setError(errorMessage);
      // Don't close dialog on error - let user see the error message
      // Dialog will stay open so user can try again or see the error
      throw new Error(errorMessage);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa tài liệu này?')) return;

    try {
      setError('');
      const response = await documentAPI.delete(id);
      if (response.success) {
        setSuccess('Xóa tài liệu thành công!');
        setTimeout(() => setSuccess(''), 3000);
        fetchDocuments();
      }
    } catch (err) {
      setError(err.message || 'Không thể xóa tài liệu');
    }
  };

  const handleCreateDocument = async (formData) => {
    try {
      const response = await documentAPI.create(formData);
      if (response.success) {
        setSuccess('Tạo tài liệu thành công!');
        setTimeout(() => setSuccess(''), 3000);
        fetchDocuments();
      }
    } catch (err) {
      throw new Error(err.message || 'Không thể tạo tài liệu');
    }
  };

  const handleEditDocument = async (formData) => {
    try {
      const response = await documentAPI.update(editingDocument._id || editingDocument.id, formData);
      if (response.success) {
        setSuccess('Cập nhật tài liệu thành công!');
        setTimeout(() => setSuccess(''), 3000);
        fetchDocuments();
        setEditingDocument(null);
      }
    } catch (err) {
      throw new Error(err.message || 'Không thể cập nhật tài liệu');
    }
  };

  const handleOpenForm = (doc = null) => {
    setEditingDocument(doc);
    setShowFormDialog(true);
  };

  const handleCloseForm = () => {
    setShowFormDialog(false);
    setEditingDocument(null);
  };

  const handleSimilaritySearch = async () => {
    if (!similarityQuery.trim()) return;

    try {
      setSearching(true);
      setError('');
      
      const filters = {};
      if (selectedAuthor) filters.author = selectedAuthor;
      if (selectedTag) filters.tags = [selectedTag];
      
      const response = await documentAPI.search(similarityQuery, filters);
      
      if (response.success) {
        setSimilarityResults(response.data || []);
        setShowSearchDialog(true);
      }
    } catch (err) {
      setError(err.message || 'Không thể tìm kiếm tài liệu');
    } finally {
      setSearching(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className={`min-h-screen p-6 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className={`text-3xl font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Quản Lý Tài Liệu
          </h1>
          <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>
            Quản lý, tìm kiếm và phân loại tài liệu của bạn
          </p>
        </div>

        {/* Messages */}
        {error && (
          <div className={`mb-4 p-4 rounded-lg ${isDark ? 'bg-red-900/30 border border-red-800' : 'bg-red-50 border border-red-200'}`}>
            <p className={isDark ? 'text-red-300' : 'text-red-700'}>{error}</p>
          </div>
        )}
        {success && (
          <div className={`mb-4 p-4 rounded-lg ${isDark ? 'bg-green-900/30 border border-green-800' : 'bg-green-50 border border-green-200'}`}>
            <p className={isDark ? 'text-green-300' : 'text-green-700'}>{success}</p>
          </div>
        )}

        {/* Actions Bar */}
        <div className={`mb-6 p-4 rounded-lg ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'}`}>
          <div className="flex flex-wrap items-center gap-4">
            {/* Text Search */}
            <div className="flex-1 min-w-[200px]">
              <div className="relative flex gap-2">
                <div className="flex-1 relative">
                  <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`} />
                  <input
                    type="text"
                    placeholder="Tìm kiếm theo tiêu đề, nội dung..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && fetchDocuments()}
                    className={cn(
                      'w-full pl-10 pr-4 py-2 rounded-lg border',
                      isDark
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                        : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                    )}
                  />
                </div>
                <button
                  onClick={fetchDocuments}
                  className={cn(
                    'px-4 py-2 rounded-lg font-medium',
                    isDark
                      ? 'bg-gray-700 hover:bg-gray-600 text-white'
                      : 'bg-gray-200 hover:bg-gray-300 text-gray-900'
                  )}
                >
                  Tìm
                </button>
              </div>
            </div>

            {/* Similarity Search */}
            <div className="flex-1 min-w-[200px]">
              <div className="relative flex gap-2">
                <div className="flex-1 relative">
                  <Sparkles className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${isDark ? 'text-purple-400' : 'text-purple-600'}`} />
                  <input
                    type="text"
                    placeholder="Tìm kiếm theo độ giống nhau (AI search)..."
                    value={similarityQuery}
                    onChange={(e) => setSimilarityQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSimilaritySearch()}
                    className={cn(
                      'w-full pl-10 pr-4 py-2 rounded-lg border',
                      isDark
                        ? 'bg-gray-700 border-purple-600 text-white placeholder-gray-400'
                        : 'bg-white border-purple-300 text-gray-900 placeholder-gray-500'
                    )}
                  />
                </div>
                <button
                  onClick={handleSimilaritySearch}
                  disabled={!similarityQuery.trim() || searching}
                  className={cn(
                    'px-4 py-2 rounded-lg font-medium flex items-center gap-2',
                    isDark
                      ? 'bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50'
                      : 'bg-purple-600 hover:bg-purple-700 text-white disabled:opacity-50'
                  )}
                >
                  {searching ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Đang tìm...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      AI Search
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Filters */}
            <select
              value={selectedAuthor}
              onChange={(e) => setSelectedAuthor(e.target.value)}
              className={cn(
                'px-4 py-2 rounded-lg border',
                isDark
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              )}
            >
              <option value="">Tất cả tác giả</option>
              {availableAuthors.map((author) => (
                <option key={author} value={author}>
                  {author}
                </option>
              ))}
            </select>

            <select
              value={selectedTag}
              onChange={(e) => setSelectedTag(e.target.value)}
              className={cn(
                'px-4 py-2 rounded-lg border',
                isDark
                  ? 'bg-gray-700 border-gray-600 text-white'
                  : 'bg-white border-gray-300 text-gray-900'
              )}
            >
              <option value="">Tất cả chủ đề</option>
              {availableTags.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>

            {/* Upload Button */}
            <button
              onClick={() => setShowUploadDialog(true)}
              className={cn(
                'px-4 py-2 rounded-lg font-medium flex items-center gap-2',
                isDark
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              )}
            >
              <Plus className="w-5 h-5" />
              Tải lên
            </button>

            {/* Create Manual Button */}
            <button
              onClick={() => handleOpenForm()}
              className={cn(
                'px-4 py-2 rounded-lg font-medium flex items-center gap-2',
                isDark
                  ? 'bg-green-600 hover:bg-green-700 text-white'
                  : 'bg-green-600 hover:bg-green-700 text-white'
              )}
            >
              <Plus className="w-5 h-5" />
              Tạo mới
            </button>
          </div>
        </div>

        {/* Documents List */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className={`w-8 h-8 animate-spin ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
          </div>
        ) : documents.length === 0 ? (
          <div className={`text-center py-12 rounded-lg ${isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'}`}>
            <FileText className={`w-16 h-16 mx-auto mb-4 ${isDark ? 'text-gray-600' : 'text-gray-400'}`} />
            <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Chưa có tài liệu nào</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {documents.map((doc) => (
              <DocumentCard
                key={doc._id || doc.id}
                document={{
                  id: doc._id || doc.id,
                  title: doc.title,
                  url: doc.url,
                  uploadDate: doc.createdAt || doc.upload_date,
                  author: doc.author,
                  publishedDate: doc.published_date,
                  tags: doc.tags || [],
                }}
                onDelete={handleDelete}
                onEdit={() => handleOpenForm(doc)}
              />
            ))}
          </div>
        )}

        {/* Upload Dialog */}
        <DocumentUpload
          open={showUploadDialog}
          onOpenChange={(open) => {
            setShowUploadDialog(open);
            if (!open) {
              // Reset error when closing dialog
              setError('');
              setSuccess('');
            }
          }}
          onUpload={async (file, progressCallback) => {
            try {
              await handleUpload(file, progressCallback);
            } catch (error) {
              // Error already handled in handleUpload, just re-throw
              // Dialog will stay open to show error message
              throw error;
            }
          }}
        />

        {/* Document Form Dialog */}
        <DocumentForm
          open={showFormDialog}
          onOpenChange={handleCloseForm}
          onSubmit={editingDocument ? handleEditDocument : handleCreateDocument}
          initialData={editingDocument}
          mode={editingDocument ? 'edit' : 'create'}
        />

        {/* Similarity Search Results Dialog */}
        {showSearchDialog && (
          <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 ${isDark ? 'bg-black/50' : 'bg-black/30'}`}>
            <div className={cn(
              'w-full max-w-4xl max-h-[80vh] overflow-y-auto rounded-lg p-6',
              isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
            )}>
              <div className="flex items-center justify-between mb-4">
                <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Kết quả tìm kiếm
                </h2>
                <button
                  onClick={() => setShowSearchDialog(false)}
                  className={isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              {similarityResults.length === 0 ? (
                <div className="text-center py-8">
                  <p className={isDark ? 'text-gray-400' : 'text-gray-600'}>Không tìm thấy kết quả</p>
                  <p className={`text-sm mt-2 ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>
                    Thử với từ khóa khác hoặc điều chỉnh bộ lọc
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className={`text-sm mb-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    Tìm thấy {similarityResults.length} kết quả cho "{similarityQuery}"
                  </p>
                  {similarityResults.map((result, index) => (
                    <div
                      key={index}
                      className={cn(
                        'p-4 rounded-lg border transition-all hover:shadow-md',
                        isDark ? 'bg-gray-700 border-gray-600 hover:border-gray-500' : 'bg-gray-50 border-gray-300 hover:border-gray-400'
                      )}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className={`font-semibold text-lg mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                            {result.document?.title || 'Untitled Document'}
                          </h3>
                          <div className="flex items-center gap-4 text-xs mt-2">
                            {result.document?.author && (
                              <span className={`flex items-center gap-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                <User className="w-3 h-3" />
                                {result.document.author}
                              </span>
                            )}
                            {result.document?.published_date && (
                              <span className={`flex items-center gap-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                                <Calendar className="w-3 h-3" />
                                {formatDate(result.document.published_date)}
                              </span>
                            )}
                          </div>
                          {result.document?.tags && result.document.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {result.document.tags.map((tag, tagIndex) => (
                                <span
                                  key={tagIndex}
                                  className={`text-xs px-2 py-0.5 rounded ${
                                    isDark
                                      ? 'bg-blue-900/30 text-blue-300'
                                      : 'bg-blue-100 text-blue-700'
                                  }`}
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        <span className={`text-sm font-semibold px-3 py-1 rounded-full whitespace-nowrap ml-4 ${
                          isDark ? 'bg-green-900/30 text-green-300 border border-green-800' : 'bg-green-100 text-green-700 border border-green-200'
                        }`}>
                          {(result.similarity * 100).toFixed(1)}% tương đồng
                        </span>
                      </div>
                      {result.snippet && (
                        <div className={cn(
                          'p-3 rounded border-l-4 mt-3',
                          isDark ? 'bg-gray-800 border-blue-500' : 'bg-white border-blue-400'
                        )}>
                          <p className={`text-sm italic ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                            "{result.snippet}..."
                          </p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DocumentsManagement;

