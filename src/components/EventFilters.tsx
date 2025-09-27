// components/EventFilters.tsx
"use client";

import React from "react";

export default function EventFilters({ filters, setFilters }: any) {
  return (
    <div className="flex flex-col sm:flex-row gap-2 items-start sm:items-center">
      <input placeholder="Search" value={filters.search} onChange={(e) => setFilters((f: any) => ({ ...f, search: e.target.value }))} className="p-2 border rounded" />
      <input type="date" value={filters.dateFrom} onChange={(e) => setFilters((f: any) => ({ ...f, dateFrom: e.target.value }))} className="p-2 border rounded" />
      <input type="date" value={filters.dateTo} onChange={(e) => setFilters((f: any) => ({ ...f, dateTo: e.target.value }))} className="p-2 border rounded" />
      <select value={filters.category} onChange={(e) => setFilters((f: any) => ({ ...f, category: e.target.value }))} className="p-2 border rounded">
        <option value="">All categories</option>
        <option value="workshop">Workshop</option>
        <option value="social">Social</option>
        <option value="meeting">Meeting</option>
      </select>
    </div>
  );
}
