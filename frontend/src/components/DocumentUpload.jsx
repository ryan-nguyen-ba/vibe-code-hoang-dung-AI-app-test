import React, { useState, useRef, useCallback } from 'react';
import { Upload, File, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from './ui/dialog';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';

/**
 * DocumentUpload Component
 * 
 * Dialog với drag-drop zone để upload documents
 * 
 * @param {Object} props
 * @param {boolean} props.open - Dialog open state
 * @param {Function} props.onOpenChange - Callback khi dialog state thay đổi
 * @param {Function} props.onUpload - Callback khi file được upload (file, progress callback)
 */
const DocumentUpload = ({ open, onOpenChange, onUpload }) => {
  const { isDark } = useDarkMode();
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingFile, setUploadingFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);

  const handleDragEnter = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, []);

  const handleFileInputChange = (e) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = async (file) => {
    if (!file) return;

    setUploadingFile({
      name: file.name,
      size: file.size,
      type: file.type,
    });
    setUploadProgress(0);

    let progressInterval = null;

    try {
      // Fallback progress simulation (only if onUpload doesn't update progress)
      progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          // Only update if progress hasn't been updated by onUpload callback
          // This is a fallback, actual progress should come from onUpload
          if (prev < 90) {
            return Math.min(prev + 5, 90);
          }
          return prev;
        });
      }, 300);

      // Call onUpload callback with progress callback
      if (onUpload) {
        await onUpload(file, (progress) => {
          // Clear interval when we get actual progress updates
          if (progressInterval) {
            clearInterval(progressInterval);
            progressInterval = null;
          }
          setUploadProgress(Math.min(progress, 100));
        });
      }

      // Ensure we reach 100% on success
      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      setUploadProgress(100);

      // Reset after a moment
      setTimeout(() => {
        setUploadingFile(null);
        setUploadProgress(0);
        onOpenChange(false);
      }, 1000); // Increased delay to show 100% completion
    } catch (error) {
      console.error('Error uploading file:', error);
      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      // Don't reset progress immediately - let user see the error
      // Keep dialog open so error message can be displayed
      // Don't close dialog automatically on error
      // Parent component will handle error display and dialog closing
      throw error;
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className={cn(
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200',
          'max-w-md'
        )}
      >
        <DialogHeader>
          <DialogTitle className={isDark ? 'text-white' : 'text-gray-900'}>
            Upload Document
          </DialogTitle>
          <DialogDescription className={isDark ? 'text-gray-400' : 'text-gray-600'}>
            Upload a document to use as a source for citations
          </DialogDescription>
        </DialogHeader>

        {/* Drag-drop zone */}
        <div
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={(e) => {
            // Only trigger file input if clicking on the drop zone itself, not on child elements
            if (e.target === e.currentTarget || e.target.closest('.drop-zone-content')) {
              handleClick();
            }
          }}
          className={cn(
            'relative border-2 border-dashed rounded-lg p-8 text-center cursor-pointer',
            'transition-all duration-200',
            isDragging
              ? isDark
                ? 'border-blue-500 bg-blue-900/20'
                : 'border-blue-500 bg-blue-50'
              : isDark
                ? 'border-gray-600 hover:border-gray-500 hover:bg-gray-700/50'
                : 'border-gray-300 hover:border-gray-400 hover:bg-gray-50'
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileInputChange}
            accept=".txt,.md,.text,.pdf,.doc,.docx"
            multiple={false}
          />

          {uploadingFile ? (
            <div className="space-y-4">
              {/* File preview */}
              <div className="flex items-center gap-3 justify-center">
                <File className={`w-8 h-8 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
                <div className="text-left">
                  <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {uploadingFile.name}
                  </p>
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                    {formatFileSize(uploadingFile.size)}
                  </p>
                </div>
              </div>

              {/* Progress bar */}
              <div className="space-y-2">
                <div className={`w-full h-2 rounded-full overflow-hidden ${
                  isDark ? 'bg-gray-700' : 'bg-gray-200'
                }`}>
                  <div
                    className={`h-full transition-all duration-200 ${
                      isDark ? 'bg-blue-500' : 'bg-blue-600'
                    }`}
                    style={{ width: `${Math.min(uploadProgress, 100)}%` }}
                  />
                </div>
                <div className="flex items-center justify-center gap-2">
                  {uploadProgress < 100 && (
                    <Loader2 className={`w-4 h-4 animate-spin ${
                      isDark ? 'text-blue-400' : 'text-blue-600'
                    }`} />
                  )}
                  <span className={`text-sm ${
                    isDark ? 'text-gray-400' : 'text-gray-600'
                  }`}>
                    {uploadProgress < 100 
                      ? `Đang xử lý... ${Math.round(uploadProgress)}%` 
                      : 'Hoàn thành!'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 drop-zone-content">
              <Upload className={`w-12 h-12 mx-auto ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`} />
              <div>
                <p className={`font-medium mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  Drop file here or click to browse
                </p>
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Supported formats: TXT, MD, PDF, DOC, DOCX
                </p>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DocumentUpload;

