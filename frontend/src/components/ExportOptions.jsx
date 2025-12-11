import React, { useState } from 'react';
import { Download, FileText, Calendar, Loader2 } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';
import { Button } from './ui/button';
import { toast } from 'sonner';

/**
 * ExportOptions Component
 * 
 * Allows exporting derivatives to CSV and ICS formats
 * 
 * @param {Object} props
 * @param {Array} props.derivatives - Array of derivative objects { title, platform, content, scheduledDate? }
 * @param {Function} props.onExport - Callback when export is triggered
 */
const ExportOptions = ({
  derivatives = [],
  onExport,
}) => {
  const { isDark } = useDarkMode();
  const [exporting, setExporting] = useState(false);
  const [exportType, setExportType] = useState(null);

  // Export to CSV
  const exportToCSV = () => {
    if (derivatives.length === 0) {
      toast.error('Không có dữ liệu để export');
      return;
    }

    setExporting(true);
    setExportType('csv');

    try {
      // Prepare CSV data
      const headers = ['Title', 'Platform', 'Content', 'Created At'];
      const rows = derivatives.map(derivative => [
        derivative.title || 'Untitled',
        derivative.platform || 'unknown',
        (derivative.content || '').replace(/"/g, '""'), // Escape quotes
        derivative.createdAt ? new Date(derivative.createdAt).toLocaleString('vi-VN') : '',
      ]);

      // Create CSV content
      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      // Create blob and download
      const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' }); // BOM for Excel
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `derivatives_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success('Đã export CSV thành công!');
      
      if (onExport) {
        onExport({ type: 'csv', count: derivatives.length });
      }
    } catch (error) {
      console.error('Error exporting CSV:', error);
      toast.error('Có lỗi xảy ra khi export CSV');
    } finally {
      setExporting(false);
      setExportType(null);
    }
  };

  // Export to ICS (iCalendar format)
  const exportToICS = () => {
    if (derivatives.length === 0) {
      toast.error('Không có dữ liệu để export');
      return;
    }

    // Filter derivatives with scheduled dates
    const scheduledDerivatives = derivatives.filter(d => d.scheduledDate || d.scheduledFor);
    
    if (scheduledDerivatives.length === 0) {
      toast.error('Không có derivatives nào có lịch publish để export');
      return;
    }

    setExporting(true);
    setExportType('ics');

    try {
      // Generate ICS content
      const now = new Date();
      const icsContent = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Content Genius//Export//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        ...scheduledDerivatives.map(derivative => {
          const eventDate = new Date(derivative.scheduledDate || derivative.scheduledFor);
          const startDate = eventDate.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
          const endDate = new Date(eventDate.getTime() + 60 * 60 * 1000).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
          const created = now.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
          
          const title = (derivative.title || 'Untitled').replace(/[,;\\]/g, '');
          const platform = derivative.platform || 'unknown';
          const content = (derivative.content || '').substring(0, 100).replace(/[,;\\]/g, '');
          
          return [
            'BEGIN:VEVENT',
            `UID:${derivative.id || derivative._id || Date.now()}-${Math.random().toString(36).substr(2, 9)}@contentgenius.com`,
            `DTSTAMP:${created}`,
            `DTSTART:${startDate}`,
            `DTEND:${endDate}`,
            `SUMMARY:${title} - ${platform}`,
            `DESCRIPTION:${content}`,
            'STATUS:CONFIRMED',
            'END:VEVENT',
          ].join('\r\n');
        }),
        'END:VCALENDAR',
      ].join('\r\n');

      // Create blob and download
      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `publish_schedule_${new Date().toISOString().split('T')[0]}.ics`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success(`Đã export ${scheduledDerivatives.length} sự kiện vào lịch!`);
      
      if (onExport) {
        onExport({ type: 'ics', count: scheduledDerivatives.length });
      }
    } catch (error) {
      console.error('Error exporting ICS:', error);
      toast.error('Có lỗi xảy ra khi export ICS');
    } finally {
      setExporting(false);
      setExportType(null);
    }
  };

  const scheduledCount = derivatives.filter(d => d.scheduledDate || d.scheduledFor).length;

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
          Export Options
        </h3>
      </div>

      <div className="space-y-3">
        {/* CSV Export */}
        <Button
          onClick={exportToCSV}
          disabled={exporting || derivatives.length === 0}
          className={cn(
            'w-full flex items-center justify-center gap-2',
            isDark
              ? 'bg-blue-600 hover:bg-blue-700 text-white'
              : 'bg-blue-600 hover:bg-blue-700 text-white'
          )}
        >
          {exporting && exportType === 'csv' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Đang export...
            </>
          ) : (
            <>
              <FileText className="w-4 h-4" />
              Export CSV ({derivatives.length} items)
            </>
          )}
        </Button>

        {/* ICS Export */}
        <Button
          onClick={exportToICS}
          disabled={exporting || scheduledCount === 0}
          variant="outline"
          className={cn(
            'w-full flex items-center justify-center gap-2',
            isDark
              ? 'border-gray-600 hover:bg-gray-700 text-white'
              : 'border-gray-300 hover:bg-gray-50 text-gray-900'
          )}
        >
          {exporting && exportType === 'ics' ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Đang export...
            </>
          ) : (
            <>
              <Calendar className="w-4 h-4" />
              Export Calendar ({scheduledCount} events)
            </>
          )}
        </Button>
      </div>

      <div className={cn(
        'mt-4 pt-4 border-t text-xs',
        isDark ? 'border-gray-700 text-gray-400' : 'border-gray-200 text-gray-500'
      )}>
        <p>CSV: Export tất cả derivatives với title, platform, content</p>
        <p className="mt-1">ICS: Export lịch publish (chỉ derivatives có scheduled date)</p>
      </div>
    </div>
  );
};

export default ExportOptions;

