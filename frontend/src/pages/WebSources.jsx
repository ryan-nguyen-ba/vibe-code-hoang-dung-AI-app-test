import React from 'react';
import { Search, Plus, Bell, MoreVertical, Play, Pause, Trash2, Edit2, CheckCircle, XCircle, AlertCircle, PauseCircle } from 'lucide-react';
import { useDarkMode } from '../context/DarkModeContext';

const WebSources = () => {
  const { isDark } = useDarkMode();

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between p-6 lg:p-8 shrink-0">
        <h1 className={`text-3xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>Web Source Management</h1>
        <div className="flex items-center gap-3">
          <button className={`p-2.5 ${isDark ? 'text-gray-400 hover:bg-white/10 hover:text-white' : 'text-gray-600 hover:bg-gray-100'} rounded-lg transition-colors`}>
            <Bell size={20} />
          </button>
          <button className={`flex items-center gap-2 h-10 px-4 ${isDark ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-600 hover:bg-blue-700'} text-white text-sm font-bold rounded-lg transition-colors`}>
            <Plus size={18} strokeWidth={3} />
            Add New Source
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden px-6 lg:px-8 pb-8 gap-6">
        {/* Main Content */}
        <div className="flex-1 flex flex-col gap-6 overflow-hidden">
          {/* Filters & Search */}
          <div className="flex flex-col gap-4 shrink-0">
            <div className="relative">
              <div className={`absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                <Search size={20} />
              </div>
              <input 
                type="text" 
                placeholder="Search sources by name or URL..." 
                className={`w-full h-12 ${isDark ? 'bg-gray-800 border-white/10 text-white placeholder-gray-500' : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400'} border rounded-xl pl-10 pr-4 focus:outline-none focus:border-blue-500/50 transition-colors`}
              />
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-none">
              <button className={`px-4 py-1.5 rounded-full ${isDark ? 'bg-blue-600/20 text-blue-400' : 'bg-blue-100 text-blue-700'} text-sm font-medium whitespace-nowrap`}>All Sources</button>
              <button className={`px-4 py-1.5 rounded-full ${isDark ? 'bg-gray-800 hover:bg-white/10 text-gray-400 hover:text-white border-white/5' : 'bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 border-gray-300'} border text-sm font-medium whitespace-nowrap transition-colors`}>Active</button>
              <button className={`px-4 py-1.5 rounded-full ${isDark ? 'bg-gray-800 hover:bg-white/10 text-gray-400 hover:text-white border-white/5' : 'bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 border-gray-300'} border text-sm font-medium whitespace-nowrap transition-colors`}>Paused</button>
              <button className={`px-4 py-1.5 rounded-full ${isDark ? 'bg-gray-800 hover:bg-white/10 text-gray-400 hover:text-white border-white/5' : 'bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-gray-900 border-gray-300'} border text-sm font-medium whitespace-nowrap transition-colors`}>Errors</button>
            </div>
          </div>

          {/* Table */}
          <div className={`flex-1 overflow-y-auto ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl border ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
            <table className="w-full text-left text-sm">
              <thead className={`text-xs uppercase ${isDark ? 'bg-white/5 text-gray-300' : 'bg-gray-50 text-gray-700'} sticky top-0 backdrop-blur-sm z-10`}>
                <tr>
                  <th className="px-6 py-4 font-semibold">Source Name</th>
                  <th className="px-6 py-4 font-semibold">URL</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Last Checked</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className={isDark ? 'divide-y divide-white/5' : 'divide-y divide-gray-200'}>
                {[
                  { name: 'TechCrunch Blog', url: 'techcrunch.com/blog', status: 'active', time: '2 mins ago' },
                  { name: 'Marketing Insights', url: 'insights.marketing.io', status: 'paused', time: '1 day ago' },
                  { name: 'Developer Forum', url: 'devforum.org', status: 'error', time: '5 hours ago' },
                  { name: 'AI Daily News', url: 'aidaily.net', status: 'active', time: '30 mins ago' },
                  { name: 'Crypto Watch', url: 'cryptowatch.com', status: 'active', time: '1 hour ago' },
                  { name: 'Design Trends', url: 'designtrends.co', status: 'paused', time: '2 days ago' },
                ].map((row, i) => (
                  <tr key={i} className={isDark ? 'hover:bg-white/5 transition-colors group' : 'hover:bg-gray-50 transition-colors group'}>
                    <td className={`px-6 py-4 font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{row.name}</td>
                    <td className={`px-6 py-4 font-mono text-xs ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>{row.url}</td>
                    <td className="px-6 py-4">
                      {row.status === 'active' && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-green-500/10 text-green-400"><span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>Active</span>}
                      {row.status === 'paused' && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-yellow-500/10 text-yellow-400"><span className="w-1.5 h-1.5 rounded-full bg-yellow-500"></span>Paused</span>}
                      {row.status === 'error' && <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-red-500/10 text-red-400"><span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>Error</span>}
                    </td>
                    <td className={`px-6 py-4 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>{row.time}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button className={`p-2 ${isDark ? 'hover:bg-white/10 text-gray-400 hover:text-white' : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'} rounded-lg transition-colors`}><Edit2 size={16} /></button>
                        <button className={`p-2 ${isDark ? 'hover:bg-white/10 text-gray-400 hover:text-white' : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'} rounded-lg transition-colors`}>
                          {row.status === 'active' ? <Pause size={16} /> : <Play size={16} />}
                        </button>
                        <button className={`p-2 ${isDark ? 'hover:bg-white/10 text-red-400 hover:text-red-300' : 'hover:bg-gray-100 text-red-600 hover:text-red-700'} rounded-lg transition-colors`}><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          
          {/* Pagination */}
          <div className="flex items-center justify-between px-2 shrink-0">
            <span className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>Showing <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>1-6</span> of <span className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>24</span></span>
            <div className="flex gap-2">
              <button className={`px-4 py-2 text-sm font-medium rounded-lg border ${isDark ? 'border-white/10 bg-gray-800 text-gray-400 hover:text-white hover:bg-white/5' : 'border-gray-300 bg-white text-gray-600 hover:text-gray-900 hover:bg-gray-50'} transition-colors`}>Previous</button>
              <button className={`px-4 py-2 text-sm font-medium rounded-lg border ${isDark ? 'border-white/10 bg-gray-800 text-gray-400 hover:text-white hover:bg-white/5' : 'border-gray-300 bg-white text-gray-600 hover:text-gray-900 hover:bg-gray-50'} transition-colors`}>Next</button>
            </div>
          </div>
        </div>

        {/* Sidebar Widget: Webhook Events */}
        <div className={`w-80 shrink-0 hidden xl:flex flex-col ${isDark ? 'bg-gray-800' : 'bg-white'} rounded-xl border ${isDark ? 'border-white/10' : 'border-gray-200'} p-6`}>
          <h2 className={`text-lg font-bold ${isDark ? 'text-white' : 'text-gray-900'} mb-6`}>Recent Webhook Events</h2>
          <div className="flex flex-col gap-6 overflow-y-auto pr-2">
            {[
              { title: 'TechCrunch Blog', status: 'Success', time: '2 mins ago', type: 'success' },
              { title: 'AI Daily News', status: 'Success', time: '30 mins ago', type: 'success' },
              { title: 'Developer Forum', status: 'Failed', time: '5 hours ago', type: 'error' },
              { title: 'Marketing Insights', status: 'Skipped (Paused)', time: '1 day ago', type: 'warning' },
            ].map((event, i) => (
              <div key={i} className="flex gap-4 group cursor-pointer">
                <div className={`mt-1 w-10 h-10 rounded-full flex items-center justify-center shrink-0 
                  ${event.type === 'success' ? 'bg-green-500/10 text-green-400' : 
                    event.type === 'error' ? 'bg-red-500/10 text-red-400' : 
                    'bg-yellow-500/10 text-yellow-400'}`}>
                  {event.type === 'success' && <CheckCircle size={20} />}
                  {event.type === 'error' && <XCircle size={20} />}
                  {event.type === 'warning' && <PauseCircle size={20} />}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className={`font-medium ${isDark ? 'text-white group-hover:text-blue-400' : 'text-gray-900 group-hover:text-blue-600'} truncate transition-colors`}>{event.title}</h4>
                  <p className={`text-sm ${isDark ? 'text-gray-500' : 'text-gray-600'}`}>{event.status} • {event.time}</p>
                  <button className={`text-xs ${isDark ? 'text-blue-400' : 'text-blue-600'} mt-1 hover:underline`}>View Details</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WebSources;





