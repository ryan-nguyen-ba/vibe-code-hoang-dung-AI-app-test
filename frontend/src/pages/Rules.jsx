import React from 'react';
import { Search, Trash2, Plus, X } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';

const Rules = () => {
  const { isDark } = useDarkMode();

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <header className="flex items-center justify-between p-6 lg:p-8 shrink-0">
        <div>
          <h1 className={`text-3xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>Manage Evaluation Rules</h1>
          <p className={`mt-1 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>Create and manage rules for content evaluation.</p>
        </div>
        <button className={`flex items-center gap-2 h-10 px-4 ${isDark ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'} text-white text-sm font-bold rounded-lg transition-colors`}>
          <Plus size={18} strokeWidth={3} />
          Create New Rule
        </button>
      </header>

      <div className="flex flex-1 overflow-hidden px-6 lg:px-8 pb-8 gap-8 flex-col lg:flex-row">
        {/* Form Column */}
        <div className={`lg:w-1/3 ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl border ${isDark ? 'border-white/10' : 'border-gray-200'} p-6 flex flex-col gap-6 overflow-y-auto`}>
           <div className="flex justify-between items-center">
             <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Edit Rule: High Score</h2>
           </div>

           <form className="flex flex-col gap-6">
             <label className="flex flex-col gap-2">
               <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Rule Name</span>
               <input type="text" defaultValue="High Score Content" className={`h-10 px-3 rounded-lg ${isDark ? 'bg-gray-900 border-white/10 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border text-sm focus:border-blue-500/50 focus:outline-none`} />
             </label>

             <label className="flex flex-col gap-2">
               <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Description</span>
               <textarea defaultValue="Automatically creates a draft post for content scoring above 85." className={`h-24 px-3 py-2 rounded-lg ${isDark ? 'bg-gray-900 border-white/10 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border text-sm focus:border-blue-500/50 focus:outline-none resize-none`} />
             </label>

             <label className="flex flex-col gap-2">
               <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Apply to Monitor</span>
               <select className={`h-10 px-3 rounded-lg ${isDark ? 'bg-gray-900 border-white/10 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border text-sm focus:border-blue-500/50 focus:outline-none`}>
                 <option>Tech News Monitor</option>
                 <option>Marketing Trends</option>
               </select>
             </label>

             <div className="flex flex-col gap-2">
               <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Include Keywords</span>
               <div className={`p-2 rounded-lg ${isDark ? 'bg-gray-900 border-white/10' : 'bg-gray-50 border-gray-300'} border min-h-[44px] flex flex-wrap gap-2`}>
                 <span className={`inline-flex items-center gap-1 px-2 py-1 ${isDark ? 'bg-blue-600/20 text-blue-400' : 'bg-blue-100 text-blue-700'} text-xs font-semibold rounded-full`}>
                   AI <button className="hover:text-white"><X size={12} /></button>
                 </span>
                 <span className={`inline-flex items-center gap-1 px-2 py-1 ${isDark ? 'bg-blue-600/20 text-blue-400' : 'bg-blue-100 text-blue-700'} text-xs font-semibold rounded-full`}>
                   automation <button className="hover:text-white"><X size={12} /></button>
                 </span>
                 <input type="text" placeholder="Add keyword..." className={`bg-transparent text-sm ${isDark ? 'text-white' : 'text-gray-900'} focus:outline-none flex-1 min-w-[80px]`} />
               </div>
               <p className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'}`}>Separated by comma or enter.</p>
             </div>

             <div className="flex flex-col gap-2">
               <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Conditions</span>
               <div className={`p-3 ${isDark ? 'bg-gray-900 border-white/10' : 'bg-gray-50 border-gray-300'} border rounded-lg flex flex-col gap-3`}>
                 <div className="flex gap-2 items-center">
                   <span className={`text-xs ${isDark ? 'text-gray-500' : 'text-gray-500'} font-mono`}>IF</span>
                   <select className={`h-8 rounded ${isDark ? 'bg-gray-800 border-white/10 text-white' : 'bg-white border-gray-300 text-gray-900'} border text-xs px-2 w-full`}><option>Score</option></select>
                   <select className={`h-8 rounded ${isDark ? 'bg-gray-800 border-white/10 text-white' : 'bg-white border-gray-300 text-gray-900'} border text-xs px-2 w-full`}><option>is greater than</option></select>
                   <input type="number" defaultValue="85" className={`h-8 rounded ${isDark ? 'bg-gray-800 border-white/10 text-white' : 'bg-white border-gray-300 text-gray-900'} border text-xs px-2 w-16`} />
                   <button type="button" className={`${isDark ? 'text-gray-500 hover:text-red-400' : 'text-gray-500 hover:text-red-600'}`}><Trash2 size={14} /></button>
                 </div>
                 <button type="button" className={`text-xs ${isDark ? 'text-blue-400' : 'text-blue-600'} font-semibold hover:underline text-left`}>+ Add Condition (AND)</button>
               </div>
             </div>

             <label className="flex flex-col gap-2">
               <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Trigger Action</span>
               <select className={`h-10 px-3 rounded-lg ${isDark ? 'bg-gray-900 border-white/10 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border text-sm focus:border-blue-500/50 focus:outline-none`}>
                 <option>Create Draft Post</option>
                 <option>Notify Slack</option>
               </select>
             </label>

             <div className="flex items-center justify-between pt-2">
               <span className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>Status</span>
               <label className="relative inline-flex items-center cursor-pointer">
                 <input type="checkbox" defaultChecked className="sr-only peer" />
                 <div className={`w-11 h-6 ${isDark ? 'bg-gray-700 peer-checked:bg-blue-600' : 'bg-gray-300 peer-checked:bg-blue-600'} peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all`}></div>
                 <span className={`ml-3 text-sm font-medium ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Active</span>
               </label>
             </div>

             <div className="flex gap-3 pt-4 border-t border-white/10">
               <button type="submit" className={`flex-1 h-10 ${isDark ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'} text-white font-bold rounded-lg transition-colors`}>Save Rule</button>
               <button type="button" className={`flex-1 h-10 ${isDark ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'} ${isDark ? 'text-white' : 'text-gray-900'} font-bold rounded-lg transition-colors`}>Cancel</button>
               <button type="button" className={`w-10 h-10 flex items-center justify-center ${isDark ? 'bg-red-500/10 hover:bg-red-500/20 text-red-500' : 'bg-red-50 hover:bg-red-100 text-red-600'} rounded-lg transition-colors`}><Trash2 size={18} /></button>
             </div>
           </form>
        </div>

        {/* List Column */}
        <div className={`lg:w-2/3 ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl border ${isDark ? 'border-white/10' : 'border-gray-200'} p-6 flex flex-col overflow-hidden`}>
           <div className="flex justify-between items-center mb-6">
             <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Rules List</h2>
             <div className="relative w-64">
               <Search size={16} className={`absolute left-3 top-1/2 -translate-y-1/2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
               <input type="text" placeholder="Search rules..." className={`w-full h-9 ${isDark ? 'bg-gray-900 border-white/10 text-white' : 'bg-gray-50 border-gray-300 text-gray-900'} border rounded-lg pl-9 pr-3 text-sm focus:outline-none focus:border-blue-500/50`} />
             </div>
           </div>
           
           <div className="overflow-x-auto">
             <table className={`w-full text-left text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
               <thead className={`text-xs uppercase ${isDark ? 'border-b border-white/10' : 'border-b border-gray-200'}`}>
                 <tr>
                   <th className={`px-4 py-3 font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Rule Name</th>
                   <th className={`px-4 py-3 font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Monitor</th>
                   <th className={`px-4 py-3 font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Status</th>
                   <th className={`px-4 py-3 font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Created Date</th>
                   <th className={`px-4 py-3 font-semibold text-right ${isDark ? 'text-white' : 'text-gray-900'}`}>Actions</th>
                 </tr>
               </thead>
               <tbody className={isDark ? 'divide-y divide-white/5' : 'divide-y divide-gray-200'}>
                 <tr className={isDark ? 'bg-white/5 border-l-2 border-blue-600' : 'bg-blue-50 border-l-2 border-blue-600'}>
                   <td className={`px-4 py-4 font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>High Score Content</td>
                   <td className={`px-4 py-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>Tech News Monitor</td>
                   <td className="px-4 py-4"><span className="text-xs px-2 py-0.5 rounded-full bg-green-500/10 text-green-400 font-medium">Active</span></td>
                   <td className={`px-4 py-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>2023-10-26</td>
                   <td className="px-4 py-4 text-right space-x-3">
                     <button className={`${isDark ? 'text-blue-400' : 'text-blue-600'} hover:underline`}>Edit</button>
                     <button className={`${isDark ? 'text-red-400' : 'text-red-600'} hover:underline`}>Delete</button>
                   </td>
                 </tr>
                 {[
                   {name: 'Negative Sentiment Alert', monitor: 'Marketing Trends', status: 'Active', date: '2023-10-22'},
                   {name: 'Competitor Mention', monitor: 'AI Development Watch', status: 'Inactive', date: '2023-09-15'},
                   {name: 'Push to CRM on Keyword Match', monitor: 'Tech News Monitor', status: 'Active', date: '2023-08-01'},
                 ].map((rule, i) => (
                   <tr key={i} className={isDark ? 'hover:bg-white/5 transition-colors' : 'hover:bg-gray-50 transition-colors'}>
                     <td className={`px-4 py-4 font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{rule.name}</td>
                     <td className={`px-4 py-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{rule.monitor}</td>
                     <td className="px-4 py-4">
                       <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${rule.status === 'Active' ? 'bg-green-500/10 text-green-400' : 'bg-yellow-500/10 text-yellow-400'}`}>{rule.status}</span>
                     </td>
                     <td className={`px-4 py-4 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>{rule.date}</td>
                     <td className="px-4 py-4 text-right space-x-3">
                       <button className={`${isDark ? 'text-blue-400' : 'text-blue-600'} hover:underline`}>Edit</button>
                       <button className={`${isDark ? 'text-red-400' : 'text-red-600'} hover:underline`}>Delete</button>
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





