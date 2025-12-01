import React from 'react';
import { PlusCircle, Trash2, X, ChevronDown } from 'lucide-react';

const ContentBrief: React.FC = () => {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <header className="p-6 lg:p-8 shrink-0">
        <h1 className="text-3xl font-black text-white">Create a New Content Brief</h1>
      </header>

      <div className="flex flex-1 overflow-hidden px-6 lg:px-8 pb-8 gap-8">
        {/* Main Form */}
        <div className="flex-1 overflow-y-auto space-y-8 pr-2">
          
          <div className="bg-surface-darker rounded-xl border border-white/10 p-6 space-y-6">
            <h2 className="text-xl font-bold text-white">Basic Information</h2>
            <div className="space-y-6">
              <label className="block">
                <span className="text-base font-medium text-white mb-2 block">Article Title</span>
                <input type="text" placeholder="Enter the title for your content" className="w-full h-14 px-4 rounded-lg bg-background-dark border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-primary/50 text-base" />
              </label>
              <label className="block">
                <span className="text-base font-medium text-white mb-2 block">Main Objective</span>
                <textarea placeholder="Describe the primary goal of this content..." className="w-full h-32 px-4 py-3 rounded-lg bg-background-dark border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-primary/50 text-base resize-y" />
              </label>
            </div>
          </div>

          <div className="bg-surface-darker rounded-xl border border-white/10 p-6 space-y-6">
            <h2 className="text-xl font-bold text-white">Audience & Style</h2>
            <div className="space-y-6">
              <div className="block">
                <span className="text-base font-medium text-white mb-2 block">Target Audience</span>
                <div className="flex flex-wrap gap-2 mb-3">
                  {['Tech Enthusiasts', 'Marketing Managers', 'Small Business Owners'].map(tag => (
                    <div key={tag} className="h-8 px-3 rounded-lg bg-white/5 border border-white/5 flex items-center gap-2 text-sm text-white">
                      {tag} <button className="hover:text-red-400"><X size={14}/></button>
                    </div>
                  ))}
                  <input type="text" placeholder="Add another tag..." className="bg-transparent text-sm text-white placeholder-gray-500 focus:outline-none h-8 px-2 min-w-[120px]" />
                </div>
              </div>
              
              <label className="block">
                <span className="text-base font-medium text-white mb-2 block">Tone of Voice</span>
                <div className="relative">
                  <select className="w-full h-14 px-4 rounded-lg bg-background-dark border border-white/10 text-white appearance-none focus:outline-none focus:border-primary/50 cursor-pointer">
                    <option>Professional & Informative</option>
                    <option>Casual & Friendly</option>
                    <option>Witty & Humorous</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={20} />
                </div>
              </label>
            </div>
          </div>

          <div className="bg-surface-darker rounded-xl border border-white/10 p-6 space-y-4">
             <div className="flex justify-between items-center mb-2">
               <h2 className="text-xl font-bold text-white">Content Structure</h2>
               <button className="flex items-center gap-1 text-sm font-bold text-primary hover:text-primary/80">
                 <PlusCircle size={16} /> Add Point
               </button>
             </div>
             {['Introduction to AI in content marketing', 'Benefits for small businesses', ''].map((val, i) => (
               <div key={i} className="flex gap-3">
                 <input type="text" defaultValue={val} placeholder="Enter a key talking point" className="flex-1 h-12 px-4 rounded-lg bg-background-dark border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-primary/50" />
                 <button className="text-gray-500 hover:text-red-400 p-2"><Trash2 size={20}/></button>
               </div>
             ))}
          </div>

        </div>

        {/* Right Sidebar */}
        <div className="w-80 shrink-0 hidden lg:flex flex-col gap-6">
          <div className="bg-surface-darker rounded-xl border border-white/10 p-6 sticky top-0">
             <div className="flex border-b border-white/10 mb-6">
               <button className="px-4 py-3 text-white font-semibold border-b-2 border-primary -mb-[1px]">Templates</button>
               <button className="px-4 py-3 text-gray-400 hover:text-white transition-colors">AI Suggestions</button>
             </div>
             
             <div className="space-y-3">
               {[
                 {title: 'SEO Blog Post', desc: 'Optimized for search engines with keyword fields.'},
                 {title: 'Press Release', desc: 'Standard format for company announcements.'},
                 {title: 'Social Media Post', desc: 'Short, engaging content for social platforms.'},
                 {title: 'Email Newsletter', desc: 'Structure for maximum engagement and clicks.'}
               ].map((t, i) => (
                 <div key={i} className="p-4 rounded-lg bg-background-dark border border-white/10 hover:border-primary/50 cursor-pointer transition-colors group">
                   <h3 className="font-bold text-white group-hover:text-primary transition-colors">{t.title}</h3>
                   <p className="text-sm text-gray-500 mt-1">{t.desc}</p>
                 </div>
               ))}
             </div>
             
             <button className="w-full mt-6 h-10 bg-primary/20 text-primary hover:bg-primary/30 font-bold rounded-lg transition-colors">
               Apply Template
             </button>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <div className="p-4 lg:px-8 border-t border-white/10 bg-surface-darker flex justify-end gap-4 shrink-0">
         <button className="h-11 px-6 rounded-lg border border-white/10 text-white font-bold hover:bg-white/5 transition-colors">Save Draft</button>
         <button className="h-11 px-6 rounded-lg bg-primary text-white font-bold hover:bg-primary/90 transition-colors">Create Brief</button>
      </div>
    </div>
  );
};

export default ContentBrief;