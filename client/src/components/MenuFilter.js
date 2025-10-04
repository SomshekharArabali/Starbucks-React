"use client"

import { useState } from "react"

const MenuFilter = ({ onFilterChange, categories, priceRange }) => {
  const [filters, setFilters] = useState({
    category: "",
    minPrice: "",
    maxPrice: "",
    search: "",
    sortBy: "name",
    inStock: false,
  })

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    onFilterChange(newFilters)
  }

  const clearFilters = () => {
    const clearedFilters = {
      category: "",
      minPrice: "",
      maxPrice: "",
      search: "",
      sortBy: "name",
      inStock: false,
    }
    setFilters(clearedFilters)
    onFilterChange(clearedFilters)
  }

  return (
    <div className="menu-filter">
      <div className="filter-section">
        <h3>Filter Menu</h3>

        {/* Search */}
        <div className="filter-group">
          <label>Search Products</label>
          <input
            type="text"
            placeholder="Search by name..."
            value={filters.search}
            onChange={(e) => handleFilterChange("search", e.target.value)}
            className="filter-input"
          />
        </div>

        {/* Category Filter */}
        <div className="filter-group">
          <label>Category</label>
          <select
            value={filters.category}
            onChange={(e) => handleFilterChange("category", e.target.value)}
            className="filter-select"
          >
            <option value="">All Categories</option>
            {categories.map((category) => (
              <option key={category} value={category}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {/* Price Range */}
        <div className="filter-group">
          <label>Price Range</label>
          <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
            <input
              type="number"
              placeholder="Min"
              value={filters.minPrice}
              onChange={(e) => handleFilterChange("minPrice", e.target.value)}
              className="filter-input"
              style={{ width: "80px" }}
              min="0"
              step="0.01"
            />
            <span>-</span>
            <input
              type="number"
              placeholder="Max"
              value={filters.maxPrice}
              onChange={(e) => handleFilterChange("maxPrice", e.target.value)}
              className="filter-input"
              style={{ width: "80px" }}
              min="0"
              step="0.01"
            />
          </div>
        </div>

        {/* Sort By */}
        <div className="filter-group">
          <label>Sort By</label>
          <select
            value={filters.sortBy}
            onChange={(e) => handleFilterChange("sortBy", e.target.value)}
            className="filter-select"
          >
            <option value="name">Name (A-Z)</option>
            <option value="-name">Name (Z-A)</option>
            <option value="price">Price (Low to High)</option>
            <option value="-price">Price (High to Low)</option>
            <option value="-rating">Rating (High to Low)</option>
            <option value="-createdAt">Newest First</option>
          </select>
        </div>

        {/* In Stock Only */}
        <div className="filter-group">
          <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <input
              type="checkbox"
              checked={filters.inStock}
              onChange={(e) => handleFilterChange("inStock", e.target.checked)}
            />
            In Stock Only
          </label>
        </div>

        {/* Clear Filters */}
        <button className="btn btn-secondary" onClick={clearFilters} style={{ width: "100%", marginTop: "1rem" }}>
          Clear All Filters
        </button>
      </div>
    </div>
  )
}

export default MenuFilter
