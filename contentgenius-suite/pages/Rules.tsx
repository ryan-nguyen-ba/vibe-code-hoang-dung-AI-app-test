import React from 'react';
import { Search, Trash2, Plus, Info, X } from 'lucide-react';

const Rules: React.FC = () => {
  return (
    <div className="flex flex-col h-full overflow-hidden">
      <header className="flex items-center justify-between p-6 lg:p-8 shrink-0">
        <div>
          <h1 className="text-3xl font-black text-white">Manage Evaluation Rules</h1>
          <p className="text-text-secondary mt-1">Create and manage rules for content evaluation.</p>
        </div>
        <button className="flex items-center gap-2 h-10 px-4 bg-primary hover:bg-primary/90 text-white text-sm font-bold rounded-lg transition-colors">
          <Plus size={18} strokeWidth={3} />
          Create New Rule
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden px-6 lg:px-8 pb-8 gap-8 flex-col lg:flex-row">
        {/* Form Column */}
        <div className="lg:w-1/3 bg-surface-darker rounded-xl border border-white/10 p-6 flex flex-col gap-6 overflow-y-auto">
           <div className="flex justify-between items-center">
             <h2 className="text-xl font-bold text-white">Edit Rule: High Score</h2>
           </div>

           <form className="flex flex-col gap-6">
             <label className="flex flex-col gap-2">
               <span className="text-sm font-medium text-white">Rule Name</span>
               <input type="text" defaultValue="High Score Content" className="h-10 px-3 rounded-lg bg-background-dark border border-white/10 text-white text-sm focus:border-primary/50 focus:outline-none" />
             </label>

             <label className="flex flex-col gap-2">
               <span className="text-sm font-medium text-white">Description</span>
               <textarea defaultValue="Automatically creates a draft post for content scoring above 85." className="h-24 px-3 py-2 rounded-lg bg-background-dark border border-white/10 text-white text-sm focus:border-primary/50 focus:outline-none resize-none" />
             </label>

             <label className="flex flex-col gap-2">
               <span className="text-sm font-medium text-white">Apply to Monitor</span>
               <select className="h-10 px-3 rounded-lg bg-background-dark border border-white/10 text-white text-sm focus:border-primary/50 focus:outline-none">
                 <option>Tech News Monitor</option>
                 <option>Marketing Trends</option>
               </select>
             </label>

             <div className="flex flex-col gap-2">
               <span className="text-sm font-medium text-white">Include Keywords</span>
               <div className="p-2 rounded-lg bg-background-dark border border-white/10 min-h-[44px] flex flex-wrap gap-2">
                 <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary/20 text-primary text-xs font-semibold rounded-full">
                   AI <button className="hover:text-white"><X size={12} /></button>
                 </span>
                 <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary/20 text-primary text-xs font-semibold rounded-full">
                   automation <button className="hover:text-white"><X size={12} /></button>
                 </span>
                 <input type="text" placeholder="Add keyword..." className="bg-transparent text-sm text-white focus:outline-none flex-1 min-w-[80px]" />
               </div>
               <p className="text-xs text-gray-500">Separated by comma or enter.</p>
             </div>

             <div className="flex flex-col gap-2">
               <span className="text-sm font-medium text-white">Conditions</span>
               <div className="p-3 bg-background-dark border border-white/10 rounded-lg flex flex-col gap-3">
                 <div className="flex gap-2 items-center">
                   <span className="text-xs text-gray-500 font-mono">IF</span>
                   <select className="h-8 rounded bg-surface-darker border border-white/10 text-xs text-white px-2 w-full"><option>Score</option></select>
                   <select className="h-8 rounded bg-surface-darker border border-white/10 text-xs text-white px-2 w-full"><option>is greater than</option></select>
                   <input type="number" defaultValue="85" className="h-8 rounded bg-surface-darker border border-white/10 text-xs text-white px-2 w-16" />
                   <button type="button" className="text-gray-500 hover:text-red-400"><Trash2 size={14} /></button>
                 </div>
                 <button type="button" className="text-xs text-primary font-semibold hover:underline text-left">+ Add Condition (AND)</button>
               </div>
             </div>

             <label className="flex flex-col gap-2">
               <span className="text-sm font-medium text-white">Trigger Action</span>
               <select className="h-10 px-3 rounded-lg bg-background-dark border border-white/10 text-white text-sm focus:border-primary/50 focus:outline-none">
                 <option>Create Draft Post</option>
                 <option>Notify Slack</option>
               </select>
             </label>

             <div className="flex items-center justify-between pt-2">
               <span className="text-sm font-medium text-white">Status</span>
               <label className="relative inline-flex items-center cursor-pointer">
                 <input type="checkbox" defaultChecked className="sr-only peer" />
                 <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                 <span className="ml-3 text-sm font-medium text-gray-300">Active</span>
               </label>
             </div>

             <div className="flex gap-3 pt-4 border-t border-white/10">
               <button type="submit" className="flex-1 h-10 bg-primary hover:bg-primary/90 text-white font-bold rounded-lg transition-colors">Save Rule</button>
               <button type="button" className="flex-1 h-10 bg-white/5 hover:bg-white/10 text-white font-bold rounded-lg transition-colors">Cancel</button>
               <button type="button" className="w-10 h-10 flex items-center justify-center bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors"><Trash2 size={18} /></button>
             </div>
           </form>
        </div>

        {/* List Column */}
        <div className="lg:w-2/3 bg-surface-darker rounded-xl border border-white/10 p-6 flex flex-col overflow-hidden">
           <div className="flex justify-between items-center mb-6">
             <h2 className="text-xl font-bold text-white">Rules List</h2>
             <div className="relative w-64">
               <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
               <input type="text" placeholder="Search rules..." className="w-full h-9 bg-background-dark border border-white/10 rounded-lg pl-9 pr-3 text-sm text-white focus:outline-none focus:border-primary/50" />
             </div>
           </div>
           
           <div className="overflow-x-auto">
             <table className="w-full text-left text-sm text-gray-400">
               <thead className="text-xs uppercase border-b border-white/10">
                 <tr>
                   <th className="px-4 py-3 font-semibold text-white">Rule Name</th>
                   <th className="px-4 py-3 font-semibold text-white">Monitor</th>
                   <th className="px-4 py-3 font-semibold text-white">Status</th>
                   <th className="px-4 py-3 font-semibold text-white">Created Date</th>
                   <th className="px-4 py-3 font-semibold text-right">Actions</th>
                 </tr>
               </thead>
               <tbody className="divide-y divide-white/5">
                 <tr className="bg-white/5 border-l-2 border-primary">
                   <td className="px-4 py-4 font-medium text-white">High Score Content</td>
                   <td className="px-4 py-4">Tech News Monitor</td>
                   <td className="px-4 py-4"><span className="text-xs px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 font-medium">Active</span></td>
                   <td className="px-4 py-4">2023-10-26</td>
                   <td className="px-4 py-4 text-right space-x-3">
                     <button className="text-primary hover:underline">Edit</button>
                     <button className="text-red-400 hover:underline">Delete</button>
                   </td>
                 </tr>
                 {[
                   {name: 'Negative Sentiment Alert', monitor: 'Marketing Trends', status: 'Active', date: '2023-10-22'},
                   {name: 'Competitor Mention', monitor: 'AI Development Watch', status: 'Inactive', date: '2023-09-15'},
                   {name: 'Push to CRM on Keyword Match', monitor: 'Tech News Monitor', status: 'Active', date: '2023-08-01'},
                 ].map((rule, i) => (
                   <tr key={i} className="hover:bg-white/5 transition-colors">
                     <td className="px-4 py-4 font-medium text-white">{rule.name}</td>
                     <td className="px-4 py-4">{rule.monitor}</td>
                     <td className="px-4 py-4">
                       <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${rule.status === 'Active' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>{rule.status}</span>
                     </td>
                     <td className="px-4 py-4">{rule.date}</td>
                     <td className="px-4 py-4 text-right space-x-3">
                       <button className="text-primary hover:underline">Edit</button>
                       <button className="text-red-400 hover:underline">Delete</button>
                     </td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
        </div>
      </div>
    </div>
  );
};

export default Rules;