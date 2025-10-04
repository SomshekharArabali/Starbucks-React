"use client"

import { useState } from "react"
import { useAuth } from "../context/AuthContext"
import axios from "axios"
import ProductCard from "./ProductCard"
import MenuFilter from "./MenuFilter"
import useSWR from "swr"

const Shop = () => {
  const [filters, setFilters] = useState({})
  const [viewMode, setViewMode] = useState("grid")
  const [showFilters, setShowFilters] = useState(false)
  const { user } = useAuth()

  const categories = ["coffee", "tea", "frappuccino", "food", "merchandise"]

  const fetcher = async (url) => {
    const { data } = await axios.get(url)
    return data
  }

  const buildQuery = (f = {}) => {
    const params = new URLSearchParams()
    if (f.category) params.set("category", f.category)
    if (f.minPrice) params.set("minPrice", f.minPrice)
    if (f.maxPrice) params.set("maxPrice", f.maxPrice)
    if (f.search) params.set("search", f.search)
    if (f.featured) params.set("featured", "true")
    params.set("limit", f.limit || 12)
    params.set("full", "false")
    return `/api/products?${params.toString()}`
  }

  const { data, error, isLoading, mutate } = useSWR(buildQuery(filters), fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 10000,
    keepPreviousData: true,
  })

  const products = data?.products || []
  const filteredProducts = (() => {
    if (!products.length) return []
    const list = [...products]
    if (filters.sortBy) {
      return sortProducts(list, filters.sortBy)
    }
    if (filters.inStock) {
      return list.filter((p) => p.inStock)
    }
    return list
  })()

  const sortProducts = (products, sortBy) => {
    const sorted = [...products]

    switch (sortBy) {
      case "name":
        return sorted.sort((a, b) => a.name.localeCompare(b.name))
      case "-name":
        return sorted.sort((a, b) => b.name.localeCompare(a.name))
      case "price":
        return sorted.sort((a, b) => a.price - b.price)
      case "-price":
        return sorted.sort((a, b) => b.price - a.price)
      case "-rating":
        return sorted.sort((a, b) => (b.rating || 0) - (a.rating || 0))
      case "-createdAt":
        return sorted.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      default:
        return sorted
    }
  }

  const handleFilterChange = (newFilters) => {
    setFilters((prev) => {
      const next = { ...prev, ...newFilters }
      return next
    })
  }

  if (isLoading) {
    return (
      <section className="shop" id="shop">
        <div className="shop-header">
          <div className="heading">
            <span>Our Menu</span>
            <h1>Handcrafted Beverages & More</h1>
            <p>Discover your new favorite drink from our extensive menu of premium coffees, teas, and treats</p>
          </div>
        </div>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading our delicious menu...</p>
        </div>
      </section>
    )
  }

  if (error) {
    console.error("[v0] products fetch error:", error)
  }

  return (
    <section className="shop" id="shop">
      <div className="shop-header">
        <div className="heading">
          <span>Our Menu</span>
          <h1>Handcrafted Beverages & More</h1>
          <p>Discover your new favorite drink from our extensive menu of premium coffees, teas, and treats</p>
        </div>

        <div className="shop-controls">
          <div className="results-info">
            <span>{filteredProducts.length} products found</span>
          </div>
          <div className="view-controls">
            <button
              className={`view-btn ${viewMode === "grid" ? "active" : ""}`}
              onClick={() => setViewMode("grid")}
              title="Grid View"
            >
              <i className="bx bx-grid-alt"></i>
            </button>
            <button
              className={`view-btn ${viewMode === "list" ? "active" : ""}`}
              onClick={() => setViewMode("list")}
              title="List View"
            >
              <i className="bx bx-list-ul"></i>
            </button>
          </div>
        </div>
      </div>

      <div className="shop-layout">
        <button className="filter-toggle" onClick={() => setShowFilters(!showFilters)}>
          <i className="bx bx-filter"></i>
          Filters
          {showFilters && <i className="bx bx-x"></i>}
        </button>

        <div className={`filters-sidebar ${showFilters ? "show" : ""}`}>
          <div className="filters-header">
            <h3>Filter Products</h3>
            <button className="close-filters" onClick={() => setShowFilters(false)}>
              <i className="bx bx-x"></i>
            </button>
          </div>
          <MenuFilter onFilterChange={handleFilterChange} categories={categories} priceRange={{ min: 0, max: 50 }} />
        </div>

        <div className="products-section">
          {filteredProducts.length === 0 ? (
            <div className="no-products">
              <div className="no-products-icon">
                <i className="bx bx-coffee"></i>
              </div>
              <h3>No products found</h3>
              <p>Try adjusting your filters or search terms</p>
              <button className="btn btn-primary" onClick={() => setFilters({})}>
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              {filteredProducts.some((p) => p.featured) && (
                <div className="featured-section">
                  <h2>Featured Items</h2>
                  <div className="featured-grid">
                    {filteredProducts
                      .filter((p) => p.featured)
                      .slice(0, 3)
                      .map((product) => (
                        <ProductCard
                          key={`featured-${product._id}`}
                          product={product}
                          isAdmin={user?.role === "admin"}
                        />
                      ))}
                  </div>
                </div>
              )}

              <div className="all-products-section">
                <h2>All Products</h2>
                <div className={`products-grid ${viewMode}`}>
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product._id}
                      product={product}
                      isAdmin={user?.role === "admin"}
                      viewMode={viewMode}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {showFilters && <div className="filters-overlay" onClick={() => setShowFilters(false)}></div>}
    </section>
  )
}

export default Shop
