import React from 'react';
import { Search, Plus, Filter, Grid, List, ChevronDown, UserPlus, Sparkles } from 'lucide-react';

const IdeaBank: React.FC = () => {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between p-6 lg:p-8 shrink-0">
        <div>
          <h1 className="text-3xl font-black text-white">Idea Bank</h1>
          <p className="text-text-secondary mt-1">Manage and organize content ideas from all sources.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex bg-surface-darker p-1 rounded-lg border border-white/10">
            <button className="p-2 bg-white/10 text-primary rounded-md shadow-sm">
              <Grid size={18} />
            </button>
            <button className="p-2 text-gray-400 hover:text-white rounded-md transition-colors">
              <List size={18} />
            </button>
          </div>
          <button className="flex items-center gap-2 h-10 px-4 bg-primary hover:bg-primary/90 text-white text-sm font-bold rounded-lg transition-colors">
            <Plus size={18} strokeWidth={3} />
            New Idea
          </button>
        </div>
      </header>

      {/* Filters */}
      <div className="px-6 lg:px-8 pb-6 flex items-center gap-3 overflow-x-auto shrink-0 scrollbar-none">
        <button className="h-9 px-4 rounded-lg bg-surface-darker border border-white/10 text-white text-sm font-medium whitespace-nowrap hover:bg-white/5">All Ideas</button>
        <button className="h-9 px-4 rounded-lg bg-surface-darker border border-white/10 text-gray-400 text-sm font-medium whitespace-nowrap hover:bg-white/5 hover:text-white flex items-center gap-2">
          Source <ChevronDown size={14} />
        </button>
        <button className="h-9 px-4 rounded-lg bg-surface-darker border border-white/10 text-gray-400 text-sm font-medium whitespace-nowrap hover:bg-white/5 hover:text-white flex items-center gap-2">
          Status <ChevronDown size={14} />
        </button>
        <button className="h-9 px-4 rounded-lg bg-surface-darker border border-white/10 text-gray-400 text-sm font-medium whitespace-nowrap hover:bg-white/5 hover:text-white flex items-center gap-2">
          Tags <ChevronDown size={14} />
        </button>
        <div className="ml-auto w-64 shrink-0 relative hidden md:block">
           <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"/>
           <input type="text" placeholder="Search ideas..." className="w-full h-9 bg-surface-darker border border-white/10 rounded-lg pl-9 pr-3 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-primary/50" />
        </div>
      </div>

      {/* Grid */}
      <div className="flex-1 overflow-y-auto px-6 lg:px-8 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {/* Card 1: AI Generated */}
          <div className="bg-surface-darker rounded-xl border border-white/10 p-5 flex flex-col gap-4 hover:border-primary/50 transition-colors cursor-pointer group">
            <div className="flex flex-col gap-2">
              <h3 className="text-lg font-bold text-white group-hover:text-primary transition-colors">Marketing Trends 2024 Analysis</h3>
              <p className="text-sm text-gray-400 line-clamp-3">
                Based on reports from HubSpot and TechCrunch, focusing on the rise of AI in personalized marketing campaigns and automation tools.
              </p>
            </div>
            <div className="mt-auto flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-green-500/10 text-green-400 text-xs font-medium">
                <Sparkles size={12} /> AI-Generated
              </span>
              <div className="flex -space-x-2">
                <div className="w-6 h-6 rounded-full border-2 border-surface-darker bg-gray-600" style={{backgroundImage: 'url("https://picsum.photos/id/10/100/100")', backgroundSize: 'cover'}}></div>
                <div className="w-6 h-6 rounded-full border-2 border-surface-darker bg-gray-600" style={{backgroundImage: 'url("https://picsum.photos/id/12/100/100")', backgroundSize: 'cover'}}></div>
              </div>
            </div>
          </div>

          {/* Card 2: Manual */}
          <div className="bg-surface-darker rounded-xl border border-white/10 p-5 flex flex-col gap-4 hover:border-primary/50 transition-colors cursor-pointer group">
            <div className="flex flex-col gap-2">
              <h3 className="text-lg font-bold text-white group-hover:text-primary transition-colors">Customer Success Case Study: ABC Corp</h3>
              <p className="text-sm text-gray-400 line-clamp-3">
                Interview with ABC Corp CTO about how they increased productivity by 50% using our suite.
              </p>
            </div>
            <div className="mt-auto flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-gray-500/20 text-gray-300 text-xs font-medium">
                Manual
              </span>
              <div className="w-6 h-6 rounded-full border-2 border-surface-darker bg-gray-600" style={{backgroundImage: 'url("https://picsum.photos/id/32/100/100")', backgroundSize: 'cover'}}></div>
            </div>
          </div>

          {/* Card 3: Webhook */}
          <div className="bg-surface-darker rounded-xl border border-white/10 p-5 flex flex-col gap-4 hover:border-primary/50 transition-colors cursor-pointer group">
            <div className="flex flex-col gap-2">
              <h3 className="text-lg font-bold text-white group-hover:text-primary transition-colors">New Zapier Integration Launch</h3>
              <p className="text-sm text-gray-400 line-clamp-3">
                Announcement post for the new Zapier integration allowing seamless workflow automation.
              </p>
            </div>
            <div className="mt-auto flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-orange-500/10 text-orange-400 text-xs font-medium">
                Webhook
              </span>
              <div className="w-6 h-6 rounded-full border-2 border-surface-darker bg-gray-700 flex items-center justify-center text-gray-400">
                <UserPlus size={12} />
              </div>
            </div>
          </div>

          {/* Card 4: New */}
          <div className="bg-surface-darker rounded-xl border border-white/10 p-5 flex flex-col gap-4 hover:border-primary/50 transition-colors cursor-pointer group">
            <div className="flex flex-col gap-2">
              <h3 className="text-lg font-bold text-white group-hover:text-primary transition-colors">Feature X Tutorial Video</h3>
              <p className="text-sm text-gray-400 line-clamp-3">
                Create a step-by-step video guide and accompanying blog post for Feature X.
              </p>
            </div>
            <div className="mt-auto flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-blue-500/10 text-blue-400 text-xs font-medium">
                New
              </span>
              <div className="flex -space-x-2">
                 <div className="w-6 h-6 rounded-full border-2 border-surface-darker bg-gray-600" style={{backgroundImage: 'url("https://picsum.photos/id/45/100/100")', backgroundSize: 'cover'}}></div>
              </div>
            </div>
          </div>

           {/* Card 5: Empty State / Add */}
           <div className="bg-transparent rounded-xl border-2 border-dashed border-white/10 p-5 flex flex-col items-center justify-center gap-4 hover:border-white/20 transition-colors cursor-pointer text-center group min-h-[200px]">
             <div className="w-12 h-12 rounded-full bg-surface-darker flex items-center justify-center text-gray-400 group-hover:text-white transition-colors">
               <Plus size={24} />
             </div>
             <div>
                <h3 className="text-white font-bold mb-1">Add New Idea</h3>
                <p className="text-xs text-gray-500">Capture a thought or let AI generate one</p>
             </div>
           </div>

        </div>
      </div>
    </div>
  );
};

export default IdeaBank;