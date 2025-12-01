import React, { useState } from 'react';
import { CheckCircle, Rss, Bold, Italic, Underline, Heading1, Heading2, Heading3, List, ListOrdered, Quote, Link, Image, Code, Cloud } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';

const ToolButton = ({ icon: Icon }) => {
  const { isDark } = useDarkMode();
  return (
    <button className={`p-2 ${isDark ? 'text-gray-400 hover:text-white hover:bg-white/10' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'} rounded-md transition-colors`}>
      <Icon size={18} />
    </button>
  );
};

const Editor = () => {
  const { isDark } = useDarkMode();
  const [content, setContent] = useState('');

  return (
    <div className={`flex flex-col h-full overflow-hidden ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Editor Header */}
      <header className={`flex h-16 items-center justify-between px-6 border-b ${isDark ? 'border-white/10 bg-gray-800' : 'border-gray-200 bg-white'} shrink-0`}>
        <div className="flex flex-col">
          <h2 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'} leading-tight`}>New Blog Post</h2>
          <div className="flex items-center gap-1.5">
            <CheckCircle size={14} className="text-green-500" />
            <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Autosaved</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className={`h-9 px-4 rounded-lg ${isDark ? 'bg-white/10 hover:bg-white/20' : 'bg-gray-100 hover:bg-gray-200'} ${isDark ? 'text-white' : 'text-gray-900'} text-sm font-bold transition-colors`}>
            Save Draft
          </button>
          <button className={`h-9 px-4 rounded-lg ${isDark ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'} text-white text-sm font-bold flex items-center gap-2 transition-colors`}>
            <Rss size={16} />
            Publish
          </button>
        </div>
      </header>

      <div className="flex-1 flex flex-col overflow-hidden p-6">
        <div className={`flex flex-col flex-1 ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl border ${isDark ? 'border-white/10' : 'border-gray-200'} overflow-hidden`}>
          {/* Toolbar */}
          <div className={`flex items-center gap-1 p-2 border-b ${isDark ? 'border-white/10' : 'border-gray-200'} overflow-x-auto shrink-0`}>
             <ToolButton icon={Bold} />
             <ToolButton icon={Italic} />
             <ToolButton icon={Underline} />
             <div className={`w-px h-6 ${isDark ? 'bg-white/10' : 'bg-gray-200'} mx-1`} />
             <ToolButton icon={Heading1} />
             <ToolButton icon={Heading2} />
             <ToolButton icon={Heading3} />
             <div className={`w-px h-6 ${isDark ? 'bg-white/10' : 'bg-gray-200'} mx-1`} />
             <ToolButton icon={List} />
             <ToolButton icon={ListOrdered} />
             <ToolButton icon={Quote} />
             <div className={`w-px h-6 ${isDark ? 'bg-white/10' : 'bg-gray-200'} mx-1`} />
             <ToolButton icon={Link} />
             <ToolButton icon={Image} />
             <ToolButton icon={Code} />
          </div>

          <div className="flex flex-1 overflow-hidden">
             {/* Text Area */}
             <textarea 
               className={`flex-1 h-full bg-transparent p-6 resize-none focus:outline-none ${isDark ? 'text-gray-200' : 'text-gray-900'} font-mono text-base leading-relaxed overflow-y-auto`}
               placeholder="Start writing your content here using Markdown..."
               value={content}
               onChange={(e) => setContent(e.target.value)}
             />
             
             {/* Preview Pane (Hidden on mobile) */}
             <div className={`hidden md:flex flex-1 flex-col border-l ${isDark ? 'border-white/10 bg-gray-900/50' : 'border-gray-200 bg-gray-50'}`}>
                <div className={`flex-1 p-6 overflow-y-auto prose prose-sm max-w-none ${isDark ? 'prose-invert' : ''}`}>
                  {content ? (
                    <div className="whitespace-pre-wrap">{content}</div> 
                  ) : (
                    <p className={isDark ? 'text-gray-500 italic' : 'text-gray-400 italic'}>Your real-time preview will appear here as you type.</p>
                  )}
                </div>
             </div>
          </div>
          
          {/* Status Bar */}
          <div className={`h-9 border-t ${isDark ? 'border-white/10 bg-gray-800' : 'border-gray-200 bg-gray-50'} flex items-center justify-between px-4 text-xs ${isDark ? 'text-gray-500' : 'text-gray-600'} shrink-0`}>
             <div className="flex items-center gap-2">
               <Cloud size={14} className="text-green-500" />
               <span>Changes saved</span>
             </div>
             <span>Word Count: {content.split(/\s+/).filter(w => w.length > 0).length}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Editor;





