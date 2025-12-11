import React, { useState, useEffect } from 'react';
import { 
  Lightbulb, 
  FileText, 
  Package, 
  Users, 
  TrendingUp,
  Calendar,
  Clock,
  CheckCircle2,
  ArrowRight,
  Plus,
  BarChart3,
  Zap
} from 'lucide-react';
import { useIdeas } from '../context/IdeaContext';
import { useDarkMode } from '../context/DarkModeContext';
import { ideaAPI, contentPlanAPI, briefAPI, analyticsAPI, scheduleAPI } from '../services/api';

const Dashboard = ({ onPageChange }) => {
  const { stats: ideaStats, loading: ideasLoading } = useIdeas();
  const { isDark } = useDarkMode();
  const [contentPlanStats, setContentPlanStats] = useState(null);
  const [briefStats, setBriefStats] = useState(null);
  const [activeTasks, setActiveTasks] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch Content Plans stats
      try {
        const planStatsRes = await contentPlanAPI.getStats();
        if (planStatsRes && planStatsRes.success && planStatsRes.data) {
          setContentPlanStats(planStatsRes.data);
        } else {
          setContentPlanStats({ total: 0, draft: 0, review: 0, approved: 0, rejected: 0 });
        }
      } catch (e) {
        console.error('Error fetching content plan stats:', e);
        setContentPlanStats({ total: 0, draft: 0, review: 0, approved: 0, rejected: 0 });
      }

      // Fetch Briefs stats
      try {
        const briefsRes = await briefAPI.getAll();
        if (briefsRes && briefsRes.success && briefsRes.data) {
          const briefs = Array.isArray(briefsRes.data) ? briefsRes.data : [];
          setBriefStats({
            total: briefs.length,
            draft: briefs.filter(b => b && b.status === 'draft').length,
            completed: briefs.filter(b => b && b.status === 'completed').length,
          });
        } else {
          setBriefStats({ total: 0, draft: 0, completed: 0 });
        }
      } catch (e) {
        console.error('Error fetching briefs:', e);
        setBriefStats({ total: 0, draft: 0, completed: 0 });
      }

      // Fetch upcoming schedules as active tasks
      try {
        const schedulesRes = await scheduleAPI.getUpcoming(5);
        if (schedulesRes && schedulesRes.success && schedulesRes.data) {
          const schedules = Array.isArray(schedulesRes.data) ? schedulesRes.data : [];
          setActiveTasks(
            schedules
              .filter(schedule => schedule && schedule._id)
              .map((schedule) => ({
                id: schedule._id,
                title: (schedule.tweetContent && schedule.tweetContent.length > 60) 
                  ? schedule.tweetContent.substring(0, 60) + '...' 
                  : schedule.tweetContent || 'Scheduled Post',
                type: 'schedule',
                deadline: schedule.scheduledFor || new Date(),
                progress: schedule.status === 'approved' ? 100 : schedule.status === 'pending_review' ? 50 : 0,
                status: schedule.status === 'approved' ? 'ready' : 'in-progress',
              }))
          );
        } else {
          setActiveTasks([]);
        }
      } catch (e) {
        console.error('Error fetching schedules:', e);
        setActiveTasks([]);
      }

      // Fetch Analytics for Reach and Engagement
      try {
        const analyticsRes = await analyticsAPI.getOverview();
        if (analyticsRes && analyticsRes.success && analyticsRes.data) {
          setAnalytics(analyticsRes.data);
        } else {
          setAnalytics(null);
        }
      } catch (e) {
        console.error('Error fetching analytics:', e);
        setAnalytics(null);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      // Set defaults on complete failure
      setContentPlanStats({ total: 0, draft: 0, review: 0, approved: 0, rejected: 0 });
      setBriefStats({ total: 0, draft: 0, completed: 0 });
      setActiveTasks([]);
      setAnalytics(null);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'ready':
        return isDark ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-700';
      case 'in-progress':
        return isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-700';
      default:
        return isDark ? 'bg-gray-500/20 text-gray-400' : 'bg-gray-100 text-gray-700';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Invalid date';
      const today = new Date();
      const diffTime = date - today;
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays < 0) return 'Quá hạn';
      if (diffDays === 0) return 'Hôm nay';
      if (diffDays === 1) return 'Ngày mai';
      return `Còn ${diffDays} ngày`;
    } catch (e) {
      console.error('Error formatting date:', e);
      return 'N/A';
    }
  };

  // Calculate KPIs
  const totalIdeas = ideaStats?.total || 0;
  const totalBriefs = briefStats?.total || 0;
  const totalPacks = contentPlanStats?.total || 0;
  const totalReach = analytics?.totalViews || 0;
  const totalEngagement = analytics?.avgEngagementRate ? parseFloat(analytics.avgEngagementRate) : 0;

  if (loading || ideasLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className={`p-6 rounded-xl animate-pulse ${
              isDark ? 'bg-gray-800' : 'bg-white'
            }`}>
              <div className={`h-4 rounded w-1/2 mb-3 ${
                isDark ? 'bg-gray-700' : 'bg-gray-200'
              }`}></div>
              <div className={`h-8 rounded w-1/3 ${
                isDark ? 'bg-gray-700' : 'bg-gray-200'
              }`}></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* ===== SECTION 1: OVERVIEW - Top KPIs ===== */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className={`text-xl font-bold ${
            isDark ? 'text-gray-100' : 'text-gray-900'
          }`}>
            Overview
          </h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {/* Ideas KPI */}
          <div className={`p-5 rounded-xl border transition-all hover:shadow-lg ${
            isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-lg ${
                isDark ? 'bg-blue-500/20' : 'bg-blue-100'
              }`}>
                <Lightbulb className={`w-5 h-5 ${
                  isDark ? 'text-blue-400' : 'text-blue-600'
                }`} />
              </div>
            </div>
            <p className={`text-sm mb-1 ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Ideas
            </p>
            <p className={`text-2xl font-bold ${
              isDark ? 'text-gray-100' : 'text-gray-900'
            }`}>
              {totalIdeas}
            </p>
            <p className={`text-xs mt-1 ${
              isDark ? 'text-gray-500' : 'text-gray-500'
            }`}>
              {ideaStats?.draft || 0} drafts
            </p>
          </div>

          {/* Briefs KPI */}
          <div className={`p-5 rounded-xl border transition-all hover:shadow-lg ${
            isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-lg ${
                isDark ? 'bg-purple-500/20' : 'bg-purple-100'
              }`}>
                <FileText className={`w-5 h-5 ${
                  isDark ? 'text-purple-400' : 'text-purple-600'
                }`} />
              </div>
            </div>
            <p className={`text-sm mb-1 ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Content Generation
            </p>
            <p className={`text-2xl font-bold ${
              isDark ? 'text-gray-100' : 'text-gray-900'
            }`}>
              {totalBriefs}
            </p>
            <p className={`text-xs mt-1 ${
              isDark ? 'text-gray-500' : 'text-gray-500'
            }`}>
              {briefStats?.completed || 0} completed
            </p>
          </div>

          {/* Content Plans KPI */}
          <div className={`p-5 rounded-xl border transition-all hover:shadow-lg ${
            isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-lg ${
                isDark ? 'bg-orange-500/20' : 'bg-orange-100'
              }`}>
                <Package className={`w-5 h-5 ${
                  isDark ? 'text-orange-400' : 'text-orange-600'
                }`} />
              </div>
            </div>
            <p className={`text-sm mb-1 ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Packs
            </p>
            <p className={`text-2xl font-bold ${
              isDark ? 'text-gray-100' : 'text-gray-900'
            }`}>
              {totalPacks}
            </p>
            <p className={`text-xs mt-1 ${
              isDark ? 'text-gray-500' : 'text-gray-500'
            }`}>
              {contentPlanStats?.approved || 0} approved
            </p>
          </div>

          {/* Reach KPI */}
          <div className={`p-5 rounded-xl border transition-all hover:shadow-lg ${
            isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-lg ${
                isDark ? 'bg-green-500/20' : 'bg-green-100'
              }`}>
                <Users className={`w-5 h-5 ${
                  isDark ? 'text-green-400' : 'text-green-600'
                }`} />
              </div>
            </div>
            <p className={`text-sm mb-1 ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Reach
            </p>
            <p className={`text-2xl font-bold ${
              isDark ? 'text-gray-100' : 'text-gray-900'
            }`}>
              {totalReach > 0 ? `${(totalReach / 1000).toFixed(1)}K` : '-'}
            </p>
            <p className={`text-xs mt-1 ${
              isDark ? 'text-gray-500' : 'text-gray-500'
            }`}>
              Total views
            </p>
          </div>

          {/* Engagement KPI */}
          <div className={`p-5 rounded-xl border transition-all hover:shadow-lg ${
            isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`p-2 rounded-lg ${
                isDark ? 'bg-pink-500/20' : 'bg-pink-100'
              }`}>
                <TrendingUp className={`w-5 h-5 ${
                  isDark ? 'text-pink-400' : 'text-pink-600'
                }`} />
              </div>
            </div>
            <p className={`text-sm mb-1 ${
              isDark ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Engagement
            </p>
            <p className={`text-2xl font-bold ${
              isDark ? 'text-gray-100' : 'text-gray-900'
            }`}>
              {totalEngagement > 0 ? `${totalEngagement}%` : '-'}
            </p>
            <p className={`text-xs mt-1 ${
              isDark ? 'text-gray-500' : 'text-gray-500'
            }`}>
              Avg. rate
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* ===== SECTION 2: WORKFLOW - Active Tasks ===== */}
        <section className="lg:col-span-2">
          <div className={`p-6 rounded-xl border ${
            isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          }`}>
            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-xl font-bold ${
                isDark ? 'text-gray-100' : 'text-gray-900'
              }`}>
                Active Tasks
              </h2>
              <span className={`text-sm px-3 py-1 rounded-full ${
                isDark ? 'bg-blue-500/20 text-blue-400' : 'bg-blue-100 text-blue-700'
              }`}>
                {activeTasks.length} active
              </span>
            </div>

            {activeTasks.length === 0 ? (
              <div className={`text-center py-8 ${
                isDark ? 'text-gray-400' : 'text-gray-500'
              }`}>
                <CheckCircle2 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p>No active tasks</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className={`border-b ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                    <tr>
                      <th className={`px-4 py-3 text-left text-xs font-medium uppercase ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        Title
                      </th>
                      <th className={`px-4 py-3 text-left text-xs font-medium uppercase ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        Stage
                      </th>
                      <th className={`px-4 py-3 text-left text-xs font-medium uppercase ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        Due Date
                      </th>
                      <th className={`px-4 py-3 text-left text-xs font-medium uppercase ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        Progress
                      </th>
                      <th className={`px-4 py-3 text-right text-xs font-medium uppercase ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody className={`divide-y ${isDark ? 'divide-gray-700' : 'divide-gray-200'}`}>
                    {activeTasks.map((task) => (
                      <tr 
                        key={task.id}
                        className={`transition-colors ${isDark ? 'hover:bg-gray-750' : 'hover:bg-gray-50'}`}
                      >
                        <td className={`px-4 py-4 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}>
                          <div className="font-medium">{task.title}</div>
                        </td>
                        <td className="px-4 py-4">
                          <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(task.status)}`}>
                            {task.status === 'in-progress' ? 'In Progress' : task.status === 'ready' ? 'Ready' : task.status}
                          </span>
                        </td>
                        <td className={`px-4 py-4 text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDate(task.deadline)}
                          </div>
                        </td>
                        <td className="px-4 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`flex-1 h-2 rounded-full overflow-hidden ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`}>
                              <div
                                className={`h-full transition-all ${
                                  task.progress === 100 ? 'bg-green-500' : 'bg-blue-500'
                                }`}
                                style={{ width: `${task.progress}%` }}
                              />
                            </div>
                            <span className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                              {task.progress}%
                            </span>
                          </div>
                        </td>
                        <td className="px-4 py-4 text-right">
                          <button
                            onClick={() => onPageChange && onPageChange('content-plans')}
                            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1 ml-auto ${
                              isDark
                                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                : 'bg-blue-600 hover:bg-blue-700 text-white'
                            }`}
                          >
                            Next Action <ArrowRight className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>

        {/* ===== SECTION 3: TOOL SHORTCUTS ===== */}
        <section>
          <div className={`p-6 rounded-xl border ${
            isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
          }`}>
            <h2 className={`text-xl font-bold mb-4 ${
              isDark ? 'text-gray-100' : 'text-gray-900'
            }`}>
              Tool Shortcuts
            </h2>
            
            <div className="space-y-3">
              {/* Content Ideas */}
              <button
                onClick={() => onPageChange && onPageChange('home')}
                className={`w-full p-4 rounded-xl text-left transition-all border ${
                  isDark
                    ? 'bg-blue-500/10 hover:bg-blue-500/20 border-blue-500/30 hover:border-blue-500/50'
                    : 'bg-blue-50 hover:bg-blue-100 border-blue-200 hover:border-blue-300'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`p-2 rounded-lg ${
                    isDark ? 'bg-blue-500/20' : 'bg-blue-200'
                  }`}>
                    <Lightbulb className={`w-6 h-6 ${
                      isDark ? 'text-blue-400' : 'text-blue-700'
                    }`} />
                  </div>
                  <h3 className={`font-semibold ${
                    isDark ? 'text-gray-100' : 'text-gray-900'
                  }`}>
                    Content Ideas
                  </h3>
                </div>
                <p className={`text-sm ${
                  isDark ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  Browse and manage your content ideas
                </p>
              </button>

              {/* Research Briefs */}
              <button
                onClick={() => onPageChange && onPageChange('briefs')}
                className={`w-full p-4 rounded-xl text-left transition-all border ${
                  isDark
                    ? 'bg-purple-500/10 hover:bg-purple-500/20 border-purple-500/30 hover:border-purple-500/50'
                    : 'bg-purple-50 hover:bg-purple-100 border-purple-200 hover:border-purple-300'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`p-2 rounded-lg ${
                    isDark ? 'bg-purple-500/20' : 'bg-purple-200'
                  }`}>
                    <FileText className={`w-6 h-6 ${
                      isDark ? 'text-purple-400' : 'text-purple-700'
                    }`} />
                  </div>
                  <h3 className={`font-semibold ${
                    isDark ? 'text-gray-100' : 'text-gray-900'
                  }`}>
                    Research Content Generation
                  </h3>
                </div>
                <p className={`text-sm ${
                  isDark ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  Create and review Content Generation
                </p>
              </button>

              {/* Content Management */}
              <button
                onClick={() => onPageChange && onPageChange('content-management')}
                className={`w-full p-4 rounded-xl text-left transition-all border ${
                  isDark
                    ? 'bg-green-500/10 hover:bg-green-500/20 border-green-500/30 hover:border-green-500/50'
                    : 'bg-green-50 hover:bg-green-100 border-green-200 hover:border-green-300'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className={`p-2 rounded-lg ${
                    isDark ? 'bg-green-500/20' : 'bg-green-200'
                  }`}>
                    <FileText className={`w-6 h-6 ${
                      isDark ? 'text-green-400' : 'text-green-700'
                    }`} />
                  </div>
                  <h3 className={`font-semibold ${
                    isDark ? 'text-gray-100' : 'text-gray-900'
                  }`}>
                    Content Management
                  </h3>
                </div>
                <p className={`text-sm ${
                  isDark ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  Manage published content
                </p>
              </button>

              {/* Bonus: Quick Actions */}
              <div className={`pt-3 mt-3 border-t ${isDark ? 'border-gray-700' : 'border-gray-200'}`}>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => onPageChange && onPageChange('ai-generator')}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                      isDark
                        ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    <Zap className="w-3 h-3 inline mr-1" />
                    AI Generator
                  </button>
                  <button
                    onClick={() => onPageChange && onPageChange('calendar')}
                    className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                      isDark
                        ? 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                    }`}
                  >
                    <Calendar className="w-3 h-3 inline mr-1" />
                    Calendar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* ===== SECTION 4: ANALYTICS - Channel Performance ===== */}
      <section>
        <div className={`p-6 rounded-xl border ${
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className={`text-xl font-bold ${
              isDark ? 'text-gray-100' : 'text-gray-900'
            }`}>
              Channel Performance
            </h2>
            <button className={`text-sm flex items-center gap-1 ${
              isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'
            }`}>
              View All <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { name: 'Twitter/X', views: 1250, engagement: 4.2, trend: '+12%' },
              { name: 'LinkedIn', views: 890, engagement: 5.8, trend: '+8%' },
              { name: 'Facebook', views: 2100, engagement: 3.5, trend: '-2%' },
            ].map((channel) => (
              <div
                key={channel.name}
                className={`p-4 rounded-lg border ${
                  isDark ? 'bg-gray-900/50 border-gray-700' : 'bg-gray-50 border-gray-200'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className={`font-medium ${
                    isDark ? 'text-gray-100' : 'text-gray-900'
                  }`}>
                    {channel.name}
                  </h3>
                  <span className={`text-xs px-2 py-1 rounded ${
                    channel.trend.startsWith('+')
                      ? isDark ? 'bg-green-500/20 text-green-400' : 'bg-green-100 text-green-700'
                      : isDark ? 'bg-red-500/20 text-red-400' : 'bg-red-100 text-red-700'
                  }`}>
                    {channel.trend}
                  </span>
                </div>
                
                {/* Simple bar chart visualization */}
                <div className="space-y-2">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                        Views
                      </span>
                      <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>
                        {channel.views.toLocaleString()}
                      </span>
                    </div>
                    <div className={`w-full h-2 rounded-full overflow-hidden ${
                      isDark ? 'bg-gray-700' : 'bg-gray-200'
                    }`}>
                      <div
                        className="h-full bg-blue-500"
                        style={{ width: `${(channel.views / 2500) * 100}%` }}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                        Engagement
                      </span>
                      <span className={isDark ? 'text-gray-300' : 'text-gray-700'}>
                        {channel.engagement}%
                      </span>
                    </div>
                    <div className={`w-full h-2 rounded-full overflow-hidden ${
                      isDark ? 'bg-gray-700' : 'bg-gray-200'
                    }`}>
                      <div
                        className="h-full bg-green-500"
                        style={{ width: `${channel.engagement * 10}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== SECTION 5: RECENT ACTIVITY ===== */}
      <section>
        <div className={`p-6 rounded-xl border ${
          isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <h2 className={`text-xl font-bold ${
              isDark ? 'text-gray-100' : 'text-gray-900'
            }`}>
              Recent Activity
            </h2>
            <button className={`text-sm flex items-center gap-1 ${
              isDark ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'
            }`}>
              View All <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3">
            {[
              { type: 'idea', action: 'Created', title: 'AI Marketing Trends 2024', time: '2 hours ago' },
              { type: 'brief', action: 'Completed', title: 'Q2 Campaign Brief', time: '5 hours ago' },
              { type: 'pack', action: 'Approved', title: 'Content Plan for Product Launch', time: '1 day ago' },
              { type: 'schedule', action: 'Published', title: 'Twitter Post', time: '2 days ago' },
            ].map((activity, index) => (
              <div
                key={index}
                className={`flex items-center gap-3 p-3 rounded-lg border transition-all ${
                  isDark ? 'bg-gray-900/50 border-gray-700 hover:bg-gray-900' : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                }`}
              >
                <div className={`p-2 rounded-lg ${
                  activity.type === 'idea' ? (isDark ? 'bg-blue-500/20' : 'bg-blue-100') :
                  activity.type === 'brief' ? (isDark ? 'bg-purple-500/20' : 'bg-purple-100') :
                  activity.type === 'pack' ? (isDark ? 'bg-orange-500/20' : 'bg-orange-100') :
                  (isDark ? 'bg-green-500/20' : 'bg-green-100')
                }`}>
                  {activity.type === 'idea' && <Lightbulb className={`w-4 h-4 ${
                    isDark ? 'text-blue-400' : 'text-blue-600'
                  }`} />}
                  {activity.type === 'brief' && <FileText className={`w-4 h-4 ${
                    isDark ? 'text-purple-400' : 'text-purple-600'
                  }`} />}
                  {activity.type === 'pack' && <Package className={`w-4 h-4 ${
                    isDark ? 'text-orange-400' : 'text-orange-600'
                  }`} />}
                  {activity.type === 'schedule' && <CheckCircle2 className={`w-4 h-4 ${
                    isDark ? 'text-green-400' : 'text-green-600'
                  }`} />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm font-medium truncate ${
                    isDark ? 'text-gray-100' : 'text-gray-900'
                  }`}>
                    <span className={isDark ? 'text-gray-400' : 'text-gray-600'}>
                      {activity.action}
                    </span>{' '}
                    {activity.title}
                  </p>
                  <p className={`text-xs mt-0.5 ${
                    isDark ? 'text-gray-500' : 'text-gray-500'
                  }`}>
                    {activity.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
