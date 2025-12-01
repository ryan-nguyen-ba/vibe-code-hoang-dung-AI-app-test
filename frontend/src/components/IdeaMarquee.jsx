import React, { useEffect, useState } from 'react';
import { FiZap, FiTwitter } from 'react-icons/fi';
import { ideaAPI } from '../services/api';
import { useDarkMode } from '../context/DarkModeContext';

const IdeaMarquee = () => {
  const { isDark } = useDarkMode();
  const [generatedIdeas, setGeneratedIdeas] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchGeneratedIdeas();
  }, []);

  const fetchGeneratedIdeas = async () => {
    try {
      const response = await ideaAPI.getAll({ limit: 100 });
      // Chuẩn hóa dữ liệu trả về (có thể là { success, data: [] } hoặc [] trực tiếp)
      const ideasData = response?.data || response || [];
      const ideas = Array.isArray(ideasData) ? ideasData : [];
      
      // Hiển thị TẤT CẢ ideas, ưu tiên tweet nếu có, nếu không thì dùng title/description
      const processedIdeas = ideas
        .filter(idea => idea.title || idea.description || idea.content) // Chỉ lấy ideas có nội dung
        .map(idea => {
          const hasTweets = idea.generatedTweets && 
                           Array.isArray(idea.generatedTweets) && 
                           idea.generatedTweets.length > 0;
          
          // Ưu tiên: tweet > description > content (truncate)
          const displayText = hasTweets 
            ? idea.generatedTweets[idea.generatedTweets.length - 1]?.tweet || ''
            : idea.description || idea.content?.substring(0, 100) || idea.title || 'Không có nội dung';
          
          return {
            ...idea,
            latestTweet: displayText,
            title: idea.title || 'Không tiêu đề',
            hasTweet: hasTweets
          };
        });
      
      // Duplicate items for seamless loop (chỉ duplicate nếu có ideas)
      if (processedIdeas.length > 0) {
        const duplicated = [...processedIdeas, ...processedIdeas, ...processedIdeas];
        setGeneratedIdeas(duplicated);
      } else {
        setGeneratedIdeas([]);
      }
    } catch (error) {
      console.error('Error fetching generated ideas:', error);
      setGeneratedIdeas([]);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return null; // Không hiển thị gì khi đang loading để tránh nhấp nháy
  }

  if (generatedIdeas.length === 0) {
    // Vẫn hiển thị thanh thông tin nhưng báo chưa có dữ liệu
    return (
      <div className={`relative overflow-hidden py-3 border-b ${
        isDark 
          ? 'bg-gray-800/80 border-gray-700' 
          : 'bg-gradient-to-r from-blue-50 via-indigo-50 to-blue-50 border-gray-200'
      }`}>
        {/* Label - Fixed on left */}
        <div className="absolute left-0 top-0 bottom-0 z-20 flex items-center px-4">
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-sm ${
            isDark
              ? 'bg-gray-700/90 border border-gray-600'
              : 'bg-white/90 border border-gray-200 shadow-sm'
          }`}>
            <FiZap className={`w-4 h-4 ${
              isDark ? 'text-yellow-400' : 'text-yellow-500'
            }`} />
            <span className={`text-xs font-semibold whitespace-nowrap ${
              isDark ? 'text-gray-300' : 'text-gray-700'
            }`}>
              Ý tưởng đã generate
            </span>
          </div>
        </div>

        {/* Empty state message */}
        <div className="flex items-center justify-center pl-40 pr-4">
          <p className={`text-xs sm:text-sm ${
            isDark ? 'text-gray-400' : 'text-gray-600'
          }`}>
            Chưa có ý tưởng nào. Hãy tạo ý tưởng từ trang Bulk Generator hoặc thêm ý tưởng mới để thấy chúng chạy ngang tại đây.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden py-3 border-b ${
      isDark 
        ? 'bg-gray-800/80 border-gray-700' 
        : 'bg-gradient-to-r from-blue-50 via-indigo-50 to-blue-50 border-gray-200'
    }`}>
      {/* Label - Fixed on left */}
      <div className="absolute left-0 top-0 bottom-0 z-20 flex items-center px-4">
        <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full backdrop-blur-sm ${
          isDark
            ? 'bg-gray-700/90 border border-gray-600'
            : 'bg-white/90 border border-gray-200 shadow-sm'
        }`}>
          <FiZap className={`w-4 h-4 ${
            isDark ? 'text-yellow-400' : 'text-yellow-500'
          }`} />
          <span className={`text-xs font-semibold whitespace-nowrap ${
            isDark ? 'text-gray-300' : 'text-gray-700'
          }`}>
            Ý tưởng đã generate
          </span>
        </div>
      </div>

      {/* Marquee Container - Scrollable content */}
      <div className="flex items-center overflow-hidden" style={{ paddingLeft: '160px' }}>
        <div className="flex animate-marquee whitespace-nowrap">
          {generatedIdeas.map((idea, index) => (
            <div
              key={`${idea._id}-${index}`}
              className={`inline-flex items-center gap-3 mx-3 px-4 py-2 rounded-xl transition-all hover:scale-105 cursor-default ${
                isDark
                  ? 'bg-gray-700/60 border border-gray-600 hover:bg-gray-700'
                  : 'bg-white/80 border border-gray-200 shadow-sm hover:bg-white'
              }`}
              style={{ minWidth: '300px' }}
            >
              <FiTwitter className={`flex-shrink-0 w-4 h-4 ${
                isDark ? 'text-blue-400' : 'text-blue-500'
              }`} />
              <div className="min-w-0 flex-1">
                <p className={`text-xs font-medium truncate mb-0.5 ${
                  isDark ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  {idea.title}
                </p>
                <p className={`text-sm truncate ${
                  isDark ? 'text-gray-200' : 'text-gray-800'
                }`} style={{ maxWidth: '250px' }}>
                  {idea.latestTweet}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default IdeaMarquee;

