import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, AlertCircle, Loader2 } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';

/**
 * PrePublishChecklist Component
 * 
 * Validates content before publishing:
 * - Length validation
 * - Citations check
 * - Toxicity check
 * - Displays pass/fail checklist
 * 
 * @param {Object} props
 * @param {string} props.content - Content to validate
 * @param {Object} props.platform - Platform config with limits
 * @param {Array} props.citations - Array of citations in content
 * @param {Function} props.onValidationChange - Callback when validation state changes
 */
const PrePublishChecklist = ({
  content = '',
  platform = { id: 'twitter', name: 'Twitter', maxLength: 280 },
  citations = [],
  onValidationChange,
}) => {
  const { isDark } = useDarkMode();
  const [checks, setChecks] = useState({
    length: { passed: false, message: '', checking: false },
    citations: { passed: false, message: '', checking: false },
    toxicity: { passed: false, message: '', checking: false },
  });
  const [overallStatus, setOverallStatus] = useState('pending'); // 'pending' | 'pass' | 'fail'

  // Validate length
  const validateLength = () => {
    const length = content.length;
    const maxLength = platform.maxLength || 280;
    const passed = length > 0 && length <= maxLength;
    
    let message = '';
    if (length === 0) {
      message = 'Nội dung không được để trống';
    } else if (length > maxLength) {
      message = `Vượt quá ${maxLength} ký tự (hiện tại: ${length})`;
    } else {
      message = `Độ dài hợp lệ: ${length}/${maxLength} ký tự`;
    }

    return { passed, message };
  };

  // Validate citations
  const validateCitations = () => {
    // Check for citation patterns like [1], [2], etc.
    const citationPattern = /\[\d+\]/g;
    const foundCitations = content.match(citationPattern) || [];
    const uniqueCitations = [...new Set(foundCitations)];
    
    // Check if citations array matches found citations
    const citationNumbers = uniqueCitations.map(c => parseInt(c.replace(/[\[\]]/g, '')));
    const maxCitation = citationNumbers.length > 0 ? Math.max(...citationNumbers) : 0;
    
    let passed = true;
    let message = '';
    
    if (citations.length === 0 && foundCitations.length === 0) {
      message = 'Không có citations (tùy chọn)';
      passed = true; // Citations are optional
    } else if (foundCitations.length > 0 && citations.length === 0) {
      message = `Tìm thấy ${foundCitations.length} citation(s) nhưng chưa có source`;
      passed = false;
    } else if (maxCitation > citations.length) {
      message = `Citation [${maxCitation}] được tham chiếu nhưng không có trong danh sách`;
      passed = false;
    } else {
      message = `Citations hợp lệ: ${citations.length} source(s)`;
      passed = true;
    }

    return { passed, message };
  };

  // Simulate toxicity check (in real app, this would call an API)
  const validateToxicity = async () => {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Simple heuristic check (in production, use actual toxicity API)
    const toxicKeywords = ['hate', 'violence', 'spam']; // Simplified
    const contentLower = content.toLowerCase();
    const hasToxicContent = toxicKeywords.some(keyword => contentLower.includes(keyword));
    
    let passed = !hasToxicContent;
    let message = '';
    
    if (hasToxicContent) {
      message = 'Phát hiện nội dung có thể không phù hợp';
      passed = false;
    } else {
      message = 'Nội dung an toàn';
      passed = true;
    }

    return { passed, message };
  };

  // Run all validations
  useEffect(() => {
    const runValidations = async () => {
      // Length check (synchronous)
      const lengthCheck = validateLength();
      setChecks(prev => ({ ...prev, length: { ...lengthCheck, checking: false } }));

      // Citations check (synchronous)
      const citationsCheck = validateCitations();
      setChecks(prev => ({ ...prev, citations: { ...citationsCheck, checking: false } }));

      // Toxicity check (async)
      setChecks(prev => ({ ...prev, toxicity: { ...prev.toxicity, checking: true } }));
      const toxicityCheck = await validateToxicity();
      setChecks(prev => ({ ...prev, toxicity: { ...toxicityCheck, checking: false } }));

      // Calculate overall status
      const allPassed = lengthCheck.passed && citationsCheck.passed && toxicityCheck.passed;
      const newStatus = allPassed ? 'pass' : 'fail';
      setOverallStatus(newStatus);

      // Notify parent
      if (onValidationChange) {
        onValidationChange({
          passed: allPassed,
          checks: {
            length: lengthCheck.passed,
            citations: citationsCheck.passed,
            toxicity: toxicityCheck.passed,
          },
        });
      }
    };

    if (content) {
      runValidations();
    } else {
      // Reset if no content
      setChecks({
        length: { passed: false, message: 'Chưa có nội dung', checking: false },
        citations: { passed: false, message: 'Chưa có nội dung', checking: false },
        toxicity: { passed: false, message: 'Chưa có nội dung', checking: false },
      });
      setOverallStatus('pending');
    }
  }, [content, citations, platform.maxLength]);

  const getStatusIcon = (check) => {
    if (check.checking) {
      return <Loader2 className="w-5 h-5 animate-spin text-blue-500" />;
    }
    if (check.passed) {
      return <CheckCircle2 className="w-5 h-5 text-green-500" />;
    }
    return <XCircle className="w-5 h-5 text-red-500" />;
  };

  const getStatusColor = (check) => {
    if (check.checking) {
      return isDark ? 'bg-blue-900/20 border-blue-800' : 'bg-blue-50 border-blue-200';
    }
    if (check.passed) {
      return isDark ? 'bg-green-900/20 border-green-800' : 'bg-green-50 border-green-200';
    }
    return isDark ? 'bg-red-900/20 border-red-800' : 'bg-red-50 border-red-200';
  };

  return (
    <div className={cn(
      'rounded-lg border p-4',
      isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
    )}>
      <div className="flex items-center justify-between mb-4">
        <h3 className={cn(
          'text-lg font-semibold',
          isDark ? 'text-white' : 'text-gray-900'
        )}>
          Pre-Publish Checklist
        </h3>
        <div className={cn(
          'px-3 py-1 rounded-full text-sm font-medium',
          overallStatus === 'pass'
            ? isDark ? 'bg-green-900/30 text-green-300' : 'bg-green-100 text-green-700'
            : overallStatus === 'fail'
            ? isDark ? 'bg-red-900/30 text-red-300' : 'bg-red-100 text-red-700'
            : isDark ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
        )}>
          {overallStatus === 'pass' ? '✅ Pass' : overallStatus === 'fail' ? '❌ Fail' : '⏳ Checking...'}
        </div>
      </div>

      <div className="space-y-3">
        {/* Length Check */}
        <div className={cn(
          'flex items-start gap-3 p-3 rounded-lg border',
          getStatusColor(checks.length)
        )}>
          {getStatusIcon(checks.length)}
          <div className="flex-1">
            <div className={cn(
              'font-medium text-sm mb-1',
              isDark ? 'text-white' : 'text-gray-900'
            )}>
              Độ dài nội dung
            </div>
            <div className={cn(
              'text-xs',
              checks.length.passed
                ? (isDark ? 'text-green-300' : 'text-green-700')
                : (isDark ? 'text-red-300' : 'text-red-700')
            )}>
              {checks.length.message}
            </div>
          </div>
        </div>

        {/* Citations Check */}
        <div className={cn(
          'flex items-start gap-3 p-3 rounded-lg border',
          getStatusColor(checks.citations)
        )}>
          {getStatusIcon(checks.citations)}
          <div className="flex-1">
            <div className={cn(
              'font-medium text-sm mb-1',
              isDark ? 'text-white' : 'text-gray-900'
            )}>
              Citations
            </div>
            <div className={cn(
              'text-xs',
              checks.citations.passed
                ? (isDark ? 'text-green-300' : 'text-green-700')
                : (isDark ? 'text-red-300' : 'text-red-700')
            )}>
              {checks.citations.message}
            </div>
          </div>
        </div>

        {/* Toxicity Check */}
        <div className={cn(
          'flex items-start gap-3 p-3 rounded-lg border',
          getStatusColor(checks.toxicity)
        )}>
          {getStatusIcon(checks.toxicity)}
          <div className="flex-1">
            <div className={cn(
              'font-medium text-sm mb-1',
              isDark ? 'text-white' : 'text-gray-900'
            )}>
              Kiểm tra độc hại
            </div>
            <div className={cn(
              'text-xs',
              checks.toxicity.passed
                ? (isDark ? 'text-green-300' : 'text-green-700')
                : (isDark ? 'text-red-300' : 'text-red-700')
            )}>
              {checks.toxicity.message}
            </div>
          </div>
        </div>
      </div>

      {overallStatus === 'fail' && (
        <div className={cn(
          'mt-4 p-3 rounded-lg border',
          isDark ? 'bg-red-900/20 border-red-800' : 'bg-red-50 border-red-200'
        )}>
          <div className="flex items-start gap-2">
            <AlertCircle className={cn(
              'w-5 h-5 flex-shrink-0 mt-0.5',
              isDark ? 'text-red-400' : 'text-red-600'
            )} />
            <div className={cn(
              'text-sm',
              isDark ? 'text-red-300' : 'text-red-700'
            )}>
              <strong>Vui lòng sửa các lỗi trên trước khi publish.</strong>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrePublishChecklist;


