import React from 'react';
import { PlusCircle, Trash2, X, ChevronDown } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';

const ContentBrief = () => {
  const { isDark } = useDarkMode();

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <header className="p-6 lg:p-8 shrink-0">
        <h1 className={`text-3xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>Create a New Content Brief</h1>
      </header>

      <div className="flex flex-1 overflow-hidden px-6 lg:px-8 pb-8 gap-8">
        {/* Main Form */}
        <div className="flex-1 overflow-y-auto space-y-8 pr-2">
          
          <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl border ${isDark ? 'border-white/10' : 'border-gray-200'} p-6 space-y-6`}>
            <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Basic Information</h2>
            <div className="space-y-6">
              <label className="block">
                <span className={`text-base font-medium ${isDark ? 'text-white' : 'text-gray-900'} mb-2 block`}>Article Title</span>
                <input type="text" placeholder="Enter the title for your content" className={`w-full h-14 px-4 rounded-lg ${isDark ? 'bg-gray-900 border-white/10 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'} border text-base focus:outline-none focus:border-blue-500/50`} />
              </label>
              <label className="block">
                <span className={`text-base font-medium ${isDark ? 'text-white' : 'text-gray-900'} mb-2 block`}>Main Objective</span>
                <textarea placeholder="Describe the primary goal of this content..." className={`w-full h-32 px-4 py-3 rounded-lg ${isDark ? 'bg-gray-900 border-white/10 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'} border text-base resize-y focus:outline-none focus:border-blue-500/50`} />
              </label>
            </div>
          </div>

          <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl border ${isDark ? 'border-white/10' : 'border-gray-200'} p-6 space-y-6`}>
            <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Audience & Style</h2>
            <div className="space-y-6">
              <div className="block">
                <span className={`text-base font-medium ${isDark ? 'text-white' : 'text-gray-900'} mb-2 block`}>Target Audience</span>
                <div className="flex flex-wrap gap-2 mb-3">
                  {['Tech Enthusiasts', 'Marketing Managers', 'Small Business Owners'].map(tag => (
                    <div key={tag} className={`h-8 px-3 rounded-lg ${isDark ? 'bg-white/5 border-white/5 text-white' : 'bg-gray-100 border-gray-300 text-gray-900'} border flex items-center gap-2 text-sm`}>
                      {tag} <button className={isDark ? 'hover:text-red-400' : 'hover:text-red-600'}><X size={14}/></button>
                    </div>
                  ))}
                  <input type="text" placeholder="Add another tag..." className={`bg-transparent text-sm ${isDark ? 'text-white placeholder-gray-500' : 'text-gray-900 placeholder-gray-400'} focus:outline-none h-8 px-2 min-w-[120px]`} />
                </div>
              </div>
              
              <label className="block">
                <span className={`text-base font-medium ${isDark ? 'text-white' : 'text-gray-900'} mb-2 block`}>Tone of Voice</span>
                <div className="relative">
                  <select className={`w-full h-14 px-4 rounded-lg ${isDark ? 'bg-gray-900 border-white/10 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border appearance-none focus:outline-none focus:border-blue-500/50 cursor-pointer`}>
                    <option>Professional & Informative</option>
                    <option>Casual & Friendly</option>
                    <option>Witty & Humorous</option>
                  </select>
                  <ChevronDown className={`absolute right-4 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-400' : 'text-gray-500'} pointer-events-none`} size={20} />
                </div>
              </label>
            </div>
          </div>

          <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl border ${isDark ? 'border-white/10' : 'border-gray-200'} p-6 space-y-4`}>
             <div className="flex justify-between items-center mb-2">
               <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Content Structure</h2>
               <button className={`flex items-center gap-1 text-sm font-bold ${isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'}`}>
                 <PlusCircle size={16} /> Add Point
               </button>
             </div>
             {['Introduction to AI in content marketing', 'Benefits for small businesses', ''].map((val, i) => (
               <div key={i} className="flex gap-3">
                 <input type="text" defaultValue={val} placeholder="Enter a key talking point" className={`flex-1 h-12 px-4 rounded-lg ${isDark ? 'bg-gray-900 border-white/10 text-white placeholder-gray-500' : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-400'} border focus:outline-none focus:border-blue-500/50`} />
                 <button className={`${isDark ? 'text-gray-500 hover:text-red-400' : 'text-gray-500 hover:text-red-600'} p-2`}><Trash2 size={20}/></button>
               </div>
             ))}
          </div>

        </div>

        {/* Right Sidebar */}
        <div className="w-80 shrink-0 hidden lg:flex flex-col gap-6">
          <div className={`${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl border ${isDark ? 'border-white/10' : 'border-gray-200'} p-6 sticky top-0`}>
             <div className={`flex border-b ${isDark ? 'border-white/10' : 'border-gray-200'} mb-6`}>
               <button className={`px-4 py-3 ${isDark ? 'text-white' : 'text-gray-900'} font-semibold border-b-2 border-blue-600 -mb-[1px]`}>Templates</button>
               <button className={`px-4 py-3 ${isDark ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'} transition-colors`}>AI Suggestions</button>
             </div>
             
             <div className="space-y-3">
               {[
                 {title: 'SEO Blog Post', desc: 'Optimized for search engines with keyword fields.'},
                 {title: 'Press Release', desc: 'Standard format for company announcements.'},
                 {title: 'Social Media Post', desc: 'Short, engaging content for social platforms.'},
                 {title: 'Email Newsletter', desc: 'Structure for maximum engagement and clicks.'}
               ].map((t, i) => (
                 <div key={i} className={`p-4 rounded-lg ${isDark ? 'bg-gray-900 border-white/10 hover:border-blue-500/50' : 'bg-gray-50 border-gray-300 hover:border-blue-500/50'} border cursor-pointer transition-colors group`}>
                   <h3 className={`font-bold ${isDark ? 'text-white group-hover:text-blue-400' : 'text-gray-900 group-hover:text-blue-600'} transition-colors`}>{t.title}</h3>
                   <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-600'} mt-1`}>{t.desc}</p>
                 </div>
               ))}
             </div>
             
             <button className={`w-full mt-6 h-10 ${isDark ? 'bg-blue-600/20 text-blue-400 hover:bg-blue-600/30' : 'bg-blue-100 text-blue-700 hover:bg-blue-200'} font-bold rounded-lg transition-colors`}>
               Apply Template
             </button>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <div className={`p-4 lg:px-8 border-t ${isDark ? 'border-white/10 bg-gray-800' : 'border-gray-200 bg-white'} flex justify-end gap-4 shrink-0`}>
         <button className={`h-11 px-6 rounded-lg border ${isDark ? 'border-white/10 text-white hover:bg-white/5' : 'border-gray-300 text-gray-700 hover:bg-gray-50'} font-bold transition-colors`}>Save Draft</button>
         <button className={`h-11 px-6 rounded-lg ${isDark ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'} text-white font-bold transition-colors`}>Create Brief</button>
      </div>
    </div>
  );
};

export default ContentBrief;





