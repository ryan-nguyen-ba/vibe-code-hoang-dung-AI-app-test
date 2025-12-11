import React, { createContext, useContext, useState, useEffect } from 'react';
import { ideaAPI } from '../services/api';

// Tạo Context
const IdeaContext = createContext();

// Custom hook để sử dụng context
export const useIdeas = () => {
  const context = useContext(IdeaContext);
  if (!context) {
    throw new Error('useIdeas phải được sử dụng trong IdeaProvider');
  }
  return context;
};

// Provider component
export const IdeaProvider = ({ children }) => {
  const [ideas, setIdeas] = useState([]);
  const [stats, setStats] = useState({ total: 0, draft: 0, published: 0, popularTags: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'table'
  const [filters, setFilters] = useState({
    status: '',
    persona: '',
    industry: '',
    tags: '',
    search: '',
    page: 1,
    limit: 12,
  });
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
    count: 0,
  });

  // Fetch ideas với filters
  const fetchIdeas = async (customFilters = filters) => {
    setLoading(true);
    setError(null);
    try {
      const response = await ideaAPI.getAll(customFilters);
      // Handle different response formats
      const ideasData = response?.data || response || [];
      const ideasArray = Array.isArray(ideasData) ? ideasData : [];
      
      setIdeas(ideasArray);
      setPagination({
        page: response?.page || 1,
        pages: response?.pages || 1,
        total: response?.total || ideasArray.length,
        count: response?.count || ideasArray.length,
      });
    } catch (err) {
      const errorMessage = err?.message || err?.response?.data?.message || 'Không thể tải danh sách ý tưởng';
      setError(errorMessage);
      setIdeas([]); // Set empty array on error
      console.error('Error fetching ideas:', err);
    } finally {
      setLoading(false);
    }
  };

  // Fetch stats
  const fetchStats = async () => {
    try {
      const data = await ideaAPI.getStats();
      setStats(data.data);
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  // Tạo idea mới
  const createIdea = async (ideaData) => {
    try {
      const data = await ideaAPI.create(ideaData);
      await fetchIdeas(); // Refresh list
      await fetchStats(); // Refresh stats
      return { success: true, data: data.data };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // Cập nhật idea
  const updateIdea = async (id, ideaData) => {
    try {
      const data = await ideaAPI.update(id, ideaData);
      await fetchIdeas(); // Refresh list
      await fetchStats(); // Refresh stats
      return { success: true, data: data.data };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // Xóa idea
  const deleteIdea = async (id) => {
    try {
      await ideaAPI.delete(id);
      await fetchIdeas(); // Refresh list
      await fetchStats(); // Refresh stats
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // Update filters và fetch lại
  const updateFilters = (newFilters) => {
    const updatedFilters = { ...filters, ...newFilters, page: 1 };
    setFilters(updatedFilters);
    fetchIdeas(updatedFilters);
  };

  // Change page
  const changePage = (newPage) => {
    const updatedFilters = { ...filters, page: newPage };
    setFilters(updatedFilters);
    fetchIdeas(updatedFilters);
  };

  // Reset filters
  const resetFilters = () => {
    const defaultFilters = {
      status: '',
      persona: '',
      industry: '',
      tags: '',
      search: '',
      page: 1,
      limit: 12,
    };
    setFilters(defaultFilters);
    fetchIdeas(defaultFilters);
  };

  // Load ideas và stats khi component mount
  useEffect(() => {
    fetchIdeas();
    fetchStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const value = {
    ideas,
    stats,
    loading,
    error,
    viewMode,
    setViewMode,
    filters,
    pagination,
    fetchIdeas,
    fetchStats,
    createIdea,
    updateIdea,
    deleteIdea,
    updateFilters,
    changePage,
    resetFilters,
  };

  return <IdeaContext.Provider value={value}>{children}</IdeaContext.Provider>;
};


