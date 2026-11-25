import React from 'react';
import { Search, Filter } from 'lucide-react';

export const FilterBar = ({ search, setSearch, filter, setFilter, filterOptions = [] }) => (
  <div className="flex flex-col sm:flex-row gap-3 mb-6 items-center justify-between">
    <div className="relative w-full sm:w-72">
      <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
      <input
        type="text"
        placeholder="Search..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full pl-9 pr-3 py-2 border border-stone-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-orange-500 bg-white text-stone-900"
      />
    </div>
    {filterOptions.length > 0 && (
      <div className="flex items-center gap-2 w-full sm:w-auto">
        <Filter className="w-4 h-4 text-stone-400" />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="border border-stone-300 rounded-lg px-3 py-2 text-xs font-semibold text-stone-700 bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
        >
          <option value="ALL">All Categories</option>
          {filterOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    )}
  </div>
);

export default FilterBar;
