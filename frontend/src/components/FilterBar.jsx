import React from 'react';
import { FiSearch, FiFilter, FiX } from 'react-icons/fi';
import { useIdeas } from '../context/IdeaContext';
import { useDarkMode } from '../context/DarkModeContext';

const FilterBar = () => {
  const { filters, updateFilters, clearFilters } = useIdeas();
  const { isDark } = useDarkMode();

  const handleSearchChange = (e) => {
    updateFilters({ search: e.target.value });
  };

  const handleStatusChange = (e) => {
    updateFilters({ status: e.target.value });
  };

  const handlePersonaChange = (e) => {
    updateFilters({ persona: e.target.value });
  };

  const handleIndustryChange = (e) => {
    updateFilters({ industry: e.target.value });
  };

  const hasActiveFilters = filters.status || filters.persona || filters.industry || filters.search;

  return (
    <div className={`p-4 mb-6 rounded-2xl shadow-lg ${
      isDark ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
    }`}>
      <div className="flex flex-col md:flex-row gap-4">
        {/* Search */}
        <div className="flex-1 relative">
          <FiSearch className={`absolute left-3 top-1/2 -translate-y-1/2 ${
            isDark ? 'text-gray-500' : 'text-gray-400'
          }`} />
          <input
            type="text"
            placeholder="Tìm kiếm theo tiêu đề hoặc nội dung..."
            value={filters.search}
            onChange={handleSearchChange}
            className={`pl-10 w-full px-4 py-2.5 rounded-xl border transition-all ${
              isDark
                ? 'bg-gray-700 border-gray-600 text-gray-100 placeholder-gray-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
            }`}
          />
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <FiFilter className={isDark ? 'text-gray-500' : 'text-gray-400'} />
          <select
            value={filters.status}
            onChange={handleStatusChange}
            className={`w-full md:w-48 px-4 py-2.5 rounded-xl border transition-all ${
              isDark
                ? 'bg-gray-700 border-gray-600 text-gray-100 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
            }`}
          >
            <option value="">Tất cả trạng thái</option>
            <option value="new">Mới</option>
            <option value="shortlisted">Sơ tuyển</option>
            <option value="approved">Đã duyệt</option>
            <option value="archived">Lưu trữ</option>
          </select>
        </div>

        {/* Persona Filter */}
        <div className="flex items-center gap-2">
          <select
            value={filters.persona || ''}
            onChange={handlePersonaChange}
            className={`w-full md:w-48 px-4 py-2.5 rounded-xl border transition-all ${
              isDark
                ? 'bg-gray-700 border-gray-600 text-gray-100 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
            }`}
          >
            <option value="">Tất cả Persona</option>
            <option value="Doanh nghiệp vừa và nhỏ">Doanh nghiệp vừa và nhỏ</option>
            <option value="Khởi nghiệp công nghệ">Khởi nghiệp công nghệ</option>
            <option value="Marketer">Marketer</option>
            <option value="Developer">Developer</option>
          </select>
        </div>

        {/* Industry Filter */}
        <div className="flex items-center gap-2">
          <select
            value={filters.industry || ''}
            onChange={handleIndustryChange}
            className={`w-full md:w-48 px-4 py-2.5 rounded-xl border transition-all ${
              isDark
                ? 'bg-gray-700 border-gray-600 text-gray-100 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
                : 'bg-white border-gray-300 text-gray-900 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20'
            }`}
          >
            <option value="">Tất cả Industry</option>
            <option value="Công nghệ">Công nghệ</option>
            <option value="AI">AI</option>
            <option value="Marketing">Marketing</option>
            <option value="E-commerce">E-commerce</option>
          </select>
        </div>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className={`px-4 py-2.5 rounded-xl font-medium transition-all flex items-center gap-2 whitespace-nowrap ${
              isDark
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <FiX />
            Xóa bộ lọc
          </button>
        )}
      </div>
    </div>
  );
};

export default FilterBar;


