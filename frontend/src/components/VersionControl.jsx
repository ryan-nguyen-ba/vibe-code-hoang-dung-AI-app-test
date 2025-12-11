import React, { useState, useEffect } from 'react';
import { Clock, RotateCcw, History, CheckCircle2, Loader2 } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';
import { Button } from './ui/button';
import Badge from './ui/badge';
import { toast } from 'sonner';
import { versionAPI } from '../services/api';

/**
 * VersionControl Component
 * 
 * Manages versions of derivatives and allows rollback
 * 
 * @param {Object} props
 * @param {Object} props.currentDerivatives - Current derivatives object
 * @param {Function} props.onSaveVersion - Callback to save a new version
 * @param {Function} props.onRollback - Callback when rolling back to a version
 * @param {Array} props.versions - Array of saved versions (optional, if provided from parent)
 */
const VersionControl = ({
  currentDerivatives = {},
  onSaveVersion,
  onRollback,
  versions: externalVersions,
}) => {
  const { isDark } = useDarkMode();
  const [versions, setVersions] = useState(externalVersions || []);
  const [currentVersion, setCurrentVersion] = useState(null);
  const [saving, setSaving] = useState(false);

  // Load versions from localStorage if not provided
  useEffect(() => {
    if (!externalVersions && typeof window !== 'undefined') {
      const saved = localStorage.getItem('derivativeVersions');
      if (saved) {
        try {
          setVersions(JSON.parse(saved));
        } catch (e) {
          console.error('Error loading versions:', e);
        }
      }
    }
  }, [externalVersions]);

  // Save versions to localStorage
  useEffect(() => {
    if (!externalVersions && typeof window !== 'undefined') {
      localStorage.setItem('derivativeVersions', JSON.stringify(versions));
    }
  }, [versions, externalVersions]);

  const handleSaveVersion = async () => {
    if (!currentDerivatives || Object.keys(currentDerivatives).length === 0) {
      toast.error('Không có nội dung để lưu');
      return;
    }

    setSaving(true);
    try {
      const newVersion = {
        id: `v${Date.now()}`,
        timestamp: new Date().toISOString(),
        derivatives: { ...currentDerivatives },
        note: `Version saved at ${new Date().toLocaleString('vi-VN')}`,
      };

      // Save to backend if API available
      try {
        const savedVersion = await versionAPI.save({
          brief_id: null, // Can be passed as prop
          pack_id: null, // Can be passed as prop
          derivatives: currentDerivatives,
          note: newVersion.note,
        });
        newVersion.id = savedVersion.data._id || savedVersion.data.id || newVersion.id;
      } catch (error) {
        console.error('Error saving version to backend:', error);
        // Continue with local storage fallback
      }

      const updatedVersions = [newVersion, ...versions].slice(0, 10); // Keep last 10 versions
      setVersions(updatedVersions);
      setCurrentVersion(newVersion.id);

      if (onSaveVersion) {
        await onSaveVersion(newVersion);
      }

      toast.success('Đã lưu version thành công!');
    } catch (error) {
      console.error('Error saving version:', error);
      toast.error('Không thể lưu version');
    } finally {
      setSaving(false);
    }
  };

  const handleRollback = (version) => {
    if (!window.confirm('Bạn có chắc muốn rollback về version này? Nội dung hiện tại sẽ bị thay thế.')) {
      return;
    }

    setCurrentVersion(version.id);
    
    if (onRollback) {
      onRollback(version.derivatives);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleString('vi-VN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className={cn(
      'rounded-lg border p-4',
      isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
    )}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <History className={cn(
            'w-5 h-5',
            isDark ? 'text-gray-400' : 'text-gray-600'
          )} />
          <h3 className={cn(
            'text-lg font-semibold',
            isDark ? 'text-white' : 'text-gray-900'
          )}>
            Version Control
          </h3>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleSaveVersion}
          disabled={saving}
          className="flex items-center gap-2"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Đang lưu...
            </>
          ) : (
            <>
              <CheckCircle2 className="w-4 h-4" />
              Lưu Version
            </>
          )}
        </Button>
      </div>

      {versions.length === 0 ? (
        <div className={cn(
          'text-center py-8',
          isDark ? 'text-gray-400' : 'text-gray-500'
        )}>
          <p className="text-sm">Chưa có version nào được lưu</p>
          <p className="text-xs mt-1">Lưu version để có thể rollback sau này</p>
        </div>
      ) : (
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {versions.map((version, index) => (
            <div
              key={version.id}
              className={cn(
                'flex items-center justify-between p-3 rounded-lg border transition-all',
                currentVersion === version.id
                  ? isDark
                    ? 'bg-blue-900/20 border-blue-800'
                    : 'bg-blue-50 border-blue-200'
                  : isDark
                    ? 'bg-gray-700 border-gray-600 hover:border-gray-500'
                    : 'bg-gray-50 border-gray-200 hover:border-gray-300'
              )}
            >
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <Clock className={cn(
                  'w-4 h-4 flex-shrink-0',
                  isDark ? 'text-gray-400' : 'text-gray-500'
                )} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={cn(
                      'font-medium text-sm',
                      isDark ? 'text-white' : 'text-gray-900'
                    )}>
                      Version {versions.length - index}
                    </span>
                    {currentVersion === version.id && (
                      <Badge variant="default" className="text-xs">
                        Current
                      </Badge>
                    )}
                  </div>
                  <div className={cn(
                    'text-xs',
                    isDark ? 'text-gray-400' : 'text-gray-500'
                  )}>
                    {formatDate(version.timestamp)}
                  </div>
                  {version.note && (
                    <div className={cn(
                      'text-xs mt-1 truncate',
                      isDark ? 'text-gray-500' : 'text-gray-600'
                    )}>
                      {version.note}
                    </div>
                  )}
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleRollback(version)}
                disabled={currentVersion === version.id}
                className="flex items-center gap-1 ml-2"
              >
                <RotateCcw className="w-3 h-3" />
                Rollback
              </Button>
            </div>
          ))}
        </div>
      )}

      {versions.length > 0 && (
        <div className={cn(
          'mt-4 pt-4 border-t text-xs',
          isDark ? 'border-gray-700 text-gray-400' : 'border-gray-200 text-gray-500'
        )}>
          Lưu ý: Chỉ lưu tối đa 10 versions gần nhất
        </div>
      )}
    </div>
  );
};

export default VersionControl;

