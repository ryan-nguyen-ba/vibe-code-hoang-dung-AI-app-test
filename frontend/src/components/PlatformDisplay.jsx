import React from 'react';
import { useDarkMode } from '../context/DarkModeContext';
import { cn } from '../lib/utils';
import { 
  Twitter, 
  Linkedin, 
  Mail, 
  FileText, 
  Search,
  ChevronRight,
  Tag,
  Calendar
} from 'lucide-react';

// Twitter - List style
const TwitterDisplay = ({ content, className = '' }) => {
  const { isDark } = useDarkMode();
  
  // Parse content into thread items (split by line breaks or numbered items)
  const threadItems = content
    .split(/\n\n|\n(?=\d+\.|\-|\•)/)
    .filter(item => item.trim())
    .map(item => item.trim());

  return (
    <div className={cn('space-y-3', className)}>
      <div className="flex items-center gap-2 mb-4">
        <Twitter className="w-5 h-5 text-blue-500" />
        <h3 className={cn('font-semibold', isDark ? 'text-white' : 'text-gray-900')}>
          Twitter Thread
        </h3>
      </div>
      
      <div className="space-y-2">
        {threadItems.map((item, index) => (
          <div
            key={index}
            className={cn(
              'flex gap-3 p-4 rounded-lg border-l-4 transition-all hover:translate-x-1',
              isDark 
                ? 'bg-gray-800 border-blue-600 hover:bg-gray-750' 
                : 'bg-white border-blue-500 hover:bg-gray-50'
            )}
          >
            <div className={cn(
              'flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold',
              isDark ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white'
            )}>
              {index + 1}
            </div>
            <p className={cn(
              'flex-1 text-sm leading-relaxed',
              isDark ? 'text-gray-200' : 'text-gray-800'
            )}>
              {item}
            </p>
          </div>
        ))}
      </div>
      
      <div className={cn(
        'text-xs flex items-center gap-2 mt-4 pt-3 border-t',
        isDark ? 'text-gray-500 border-gray-700' : 'text-gray-500 border-gray-200'
      )}>
        <span>{threadItems.length} tweets in thread</span>
      </div>
    </div>
  );
};

// LinkedIn - Blockquote style
const LinkedInDisplay = ({ content, className = '' }) => {
  const { isDark } = useDarkMode();
  
  // Parse content into paragraphs
  const paragraphs = content.split('\n\n').filter(p => p.trim());

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center gap-2 mb-4">
        <Linkedin className="w-5 h-5 text-blue-600" />
        <h3 className={cn('font-semibold', isDark ? 'text-white' : 'text-gray-900')}>
          LinkedIn Post
        </h3>
      </div>
      
      <blockquote
        className={cn(
          'border-l-4 pl-6 pr-4 py-4 rounded-r-lg space-y-3',
          isDark 
            ? 'bg-gradient-to-r from-blue-900/20 to-transparent border-blue-600' 
            : 'bg-gradient-to-r from-blue-50 to-transparent border-blue-500'
        )}
      >
        {paragraphs.map((paragraph, index) => (
          <p
            key={index}
            className={cn(
              'text-sm leading-relaxed',
              isDark ? 'text-gray-200' : 'text-gray-800',
              index === 0 && 'text-base font-medium'
            )}
          >
            {paragraph}
          </p>
        ))}
      </blockquote>
      
      <div className={cn(
        'flex items-center gap-4 text-xs',
        isDark ? 'text-gray-500' : 'text-gray-500'
      )}>
        <span className="flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          Professional
        </span>
        <span>•</span>
        <span>{content.length} characters</span>
      </div>
    </div>
  );
};

// Newsletter - 2 column layout
const NewsletterDisplay = ({ content, className = '' }) => {
  const { isDark } = useDarkMode();
  
  // Parse content into sections
  const sections = content.split(/\n\n/).filter(s => s.trim());
  const midpoint = Math.ceil(sections.length / 2);
  const leftColumn = sections.slice(0, midpoint);
  const rightColumn = sections.slice(midpoint);

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center gap-2 mb-4">
        <Mail className="w-5 h-5 text-purple-500" />
        <h3 className={cn('font-semibold', isDark ? 'text-white' : 'text-gray-900')}>
          Newsletter Format
        </h3>
      </div>
      
      <div
        className={cn(
          'p-6 rounded-lg border-2 border-dashed',
          isDark 
            ? 'bg-gray-800 border-purple-600/50' 
            : 'bg-purple-50 border-purple-300'
        )}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Column */}
          <div className="space-y-4">
            {leftColumn.map((section, index) => (
              <div
                key={`left-${index}`}
                className={cn(
                  'p-4 rounded-lg',
                  isDark ? 'bg-gray-750' : 'bg-white'
                )}
              >
                <p className={cn(
                  'text-sm leading-relaxed',
                  isDark ? 'text-gray-200' : 'text-gray-800'
                )}>
                  {section}
                </p>
              </div>
            ))}
          </div>
          
          {/* Right Column */}
          <div className="space-y-4">
            {rightColumn.map((section, index) => (
              <div
                key={`right-${index}`}
                className={cn(
                  'p-4 rounded-lg',
                  isDark ? 'bg-gray-750' : 'bg-white'
                )}
              >
                <p className={cn(
                  'text-sm leading-relaxed',
                  isDark ? 'text-gray-200' : 'text-gray-800'
                )}>
                  {section}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      <div className={cn(
        'text-xs flex items-center gap-2',
        isDark ? 'text-gray-500' : 'text-gray-500'
      )}>
        <span>📧 Email-optimized layout</span>
        <span>•</span>
        <span>2-column responsive design</span>
      </div>
    </div>
  );
};

// Blog Summary - Card style
const BlogSummaryDisplay = ({ content, className = '' }) => {
  const { isDark } = useDarkMode();
  
  // Extract title (first line) and sections
  const lines = content.split('\n').filter(l => l.trim());
  const title = lines[0] || 'Blog Post';
  const sections = lines.slice(1).join('\n').split('\n\n').filter(s => s.trim());

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center gap-2 mb-4">
        <FileText className="w-5 h-5 text-green-500" />
        <h3 className={cn('font-semibold', isDark ? 'text-white' : 'text-gray-900')}>
          Blog Summary
        </h3>
      </div>
      
      <div
        className={cn(
          'rounded-xl overflow-hidden border shadow-lg',
          isDark 
            ? 'bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700' 
            : 'bg-gradient-to-br from-white to-gray-50 border-gray-200'
        )}
      >
        {/* Card Header */}
        <div
          className={cn(
            'p-6 border-b',
            isDark 
              ? 'bg-gradient-to-r from-green-900/30 to-blue-900/30 border-gray-700' 
              : 'bg-gradient-to-r from-green-50 to-blue-50 border-gray-200'
          )}
        >
          <h4 className={cn(
            'text-xl font-bold mb-2',
            isDark ? 'text-white' : 'text-gray-900'
          )}>
            {title.replace(/^#+\s*/, '')}
          </h4>
          <div className="flex items-center gap-2 text-xs">
            <span className={cn(
              'px-2 py-1 rounded-full',
              isDark ? 'bg-green-900 text-green-300' : 'bg-green-100 text-green-700'
            )}>
              Summary
            </span>
            <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>
              {sections.length} key points
            </span>
          </div>
        </div>
        
        {/* Card Body */}
        <div className="p-6 space-y-3">
          {sections.map((section, index) => (
            <div
              key={index}
              className="flex items-start gap-3 group"
            >
              <ChevronRight className={cn(
                'w-4 h-4 mt-0.5 flex-shrink-0 transition-transform group-hover:translate-x-1',
                isDark ? 'text-green-400' : 'text-green-600'
              )} />
              <p className={cn(
                'text-sm leading-relaxed flex-1',
                isDark ? 'text-gray-300' : 'text-gray-700'
              )}>
                {section}
              </p>
            </div>
          ))}
        </div>
        
        {/* Card Footer */}
        <div className={cn(
          'px-6 py-3 border-t text-xs',
          isDark 
            ? 'bg-gray-800/50 border-gray-700 text-gray-500' 
            : 'bg-gray-50 border-gray-200 text-gray-600'
        )}>
          <div className="flex items-center justify-between">
            <span>📝 Blog format</span>
            <span>{content.split(' ').length} words</span>
          </div>
        </div>
      </div>
    </div>
  );
};

// SEO Meta - Input box style
const SEOMetaDisplay = ({ content, className = '' }) => {
  const { isDark } = useDarkMode();
  
  // Parse SEO content (assuming format: title, description, keywords)
  const lines = content.split('\n').filter(l => l.trim());
  const seoData = {
    title: '',
    description: '',
    keywords: [],
  };
  
  lines.forEach(line => {
    if (line.toLowerCase().includes('title:')) {
      seoData.title = line.split(':').slice(1).join(':').trim();
    } else if (line.toLowerCase().includes('description:')) {
      seoData.description = line.split(':').slice(1).join(':').trim();
    } else if (line.toLowerCase().includes('keyword')) {
      const keywordPart = line.split(':').slice(1).join(':').trim();
      seoData.keywords = keywordPart.split(',').map(k => k.trim()).filter(Boolean);
    }
  });
  
  // Fallback if no structured data
  if (!seoData.title && !seoData.description && seoData.keywords.length === 0) {
    const allLines = lines.filter(l => l.trim());
    seoData.title = allLines[0] || '';
    seoData.description = allLines.slice(1).join(' ') || content.substring(0, 160);
  }

  return (
    <div className={cn('space-y-4', className)}>
      <div className="flex items-center gap-2 mb-4">
        <Search className="w-5 h-5 text-orange-500" />
        <h3 className={cn('font-semibold', isDark ? 'text-white' : 'text-gray-900')}>
          SEO Meta Information
        </h3>
      </div>
      
      <div className="space-y-4">
        {/* Title */}
        <div>
          <label className={cn(
            'block text-xs font-medium mb-2',
            isDark ? 'text-gray-400' : 'text-gray-600'
          )}>
            Meta Title ({seoData.title.length}/60)
          </label>
          <div
            className={cn(
              'px-4 py-3 rounded-lg border font-mono text-sm',
              isDark 
                ? 'bg-gray-800 border-gray-700 text-gray-200' 
                : 'bg-white border-gray-300 text-gray-900',
              seoData.title.length > 60 && 'border-red-500'
            )}
          >
            {seoData.title || 'No title provided'}
          </div>
        </div>
        
        {/* Description */}
        <div>
          <label className={cn(
            'block text-xs font-medium mb-2',
            isDark ? 'text-gray-400' : 'text-gray-600'
          )}>
            Meta Description ({seoData.description.length}/160)
          </label>
          <div
            className={cn(
              'px-4 py-3 rounded-lg border font-mono text-sm min-h-[80px]',
              isDark 
                ? 'bg-gray-800 border-gray-700 text-gray-200' 
                : 'bg-white border-gray-300 text-gray-900',
              seoData.description.length > 160 && 'border-red-500'
            )}
          >
            {seoData.description || 'No description provided'}
          </div>
        </div>
        
        {/* Keywords */}
        {seoData.keywords.length > 0 && (
          <div>
            <label className={cn(
              'block text-xs font-medium mb-2',
              isDark ? 'text-gray-400' : 'text-gray-600'
            )}>
              Keywords ({seoData.keywords.length})
            </label>
            <div className="flex flex-wrap gap-2">
              {seoData.keywords.map((keyword, index) => (
                <span
                  key={index}
                  className={cn(
                    'inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium',
                    isDark 
                      ? 'bg-orange-900/30 text-orange-300 border border-orange-700' 
                      : 'bg-orange-100 text-orange-700 border border-orange-300'
                  )}
                >
                  <Tag className="w-3 h-3" />
                  {keyword}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
      
      <div className={cn(
        'text-xs p-3 rounded-lg',
        isDark ? 'bg-orange-900/20 text-orange-300' : 'bg-orange-50 text-orange-700'
      )}>
        💡 Optimized for search engines
      </div>
    </div>
  );
};

// Main component that routes to appropriate display
const PlatformDisplay = ({ platform, content, className = '' }) => {
  if (!content || !content.trim()) {
    return (
      <div className={cn(
        'p-8 text-center rounded-lg border-2 border-dashed',
        'text-gray-500',
        className
      )}>
        No content available for {platform}
      </div>
    );
  }

  switch (platform?.toLowerCase()) {
    case 'twitter':
    case 'x':
      return <TwitterDisplay content={content} className={className} />;
    case 'linkedin':
      return <LinkedInDisplay content={content} className={className} />;
    case 'newsletter':
    case 'email':
      return <NewsletterDisplay content={content} className={className} />;
    case 'blog':
    case 'article':
      return <BlogSummaryDisplay content={content} className={className} />;
    case 'seo':
    case 'meta':
      return <SEOMetaDisplay content={content} className={className} />;
    default:
      // Generic display for other platforms
      return (
        <div className={className}>
          <pre className="whitespace-pre-wrap font-sans text-sm">
            {content}
          </pre>
        </div>
      );
  }
};

export default PlatformDisplay;
export {
  TwitterDisplay,
  LinkedInDisplay,
  NewsletterDisplay,
  BlogSummaryDisplay,
  SEOMetaDisplay,
};

