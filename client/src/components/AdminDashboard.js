"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../context/AuthContext"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import { toast } from "react-toastify"

const AdminDashboard = () => {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState("products")
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [users, setUsers] = useState([])
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalUsers: 0,
    totalRevenue: 0,
  })
  const [loadingData, setLoadingData] = useState(true)

  useEffect(() => {
    if (!loading && (!user || user.role !== "admin")) {
      navigate("/")
      toast.error("Admin access required")
    }
  }, [user, loading, navigate])

  useEffect(() => {
    if (user && user.role === "admin") {
      fetchDashboardData()
    }
  }, [user])

  const fetchDashboardData = async () => {
    try {
      const [productsRes, ordersRes, usersRes] = await Promise.all([
        axios.get("/api/products?limit=50"),
        axios.get("/api/orders?limit=50"),
        axios.get("/api/users?limit=50"),
      ])

      setProducts(productsRes.data.products || [])
      setOrders(ordersRes.data.orders || [])
      setUsers(usersRes.data.users || [])

      // Calculate stats
      const totalRevenue = (ordersRes.data.orders || []).reduce((sum, order) => sum + order.totalAmount, 0)
      setStats({
        totalProducts: productsRes.data.pagination?.totalProducts || 0,
        totalOrders: ordersRes.data.pagination?.totalOrders || 0,
        totalUsers: usersRes.data.pagination?.totalUsers || 0,
        totalRevenue,
      })
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error)
      toast.error("Failed to load dashboard data")
    } finally {
      setLoadingData(false)
    }
  }

  if (loading || loadingData) {
    return <div style={{ padding: "100px 10%", textAlign: "center" }}>Loading admin dashboard...</div>
  }

  if (!user || user.role !== "admin") {
    return null
  }

  return (
    <section style={{ paddingTop: "100px", minHeight: "100vh", background: "#f8f9fa" }}>
      <div className="heading">
        <span>Admin Panel</span>
        <h1>Dashboard</h1>
      </div>

      {/* Stats Cards */}
      <div style={{ display: "flex", gap: "2rem", margin: "2rem 10%", flexWrap: "wrap" }}>
        <div className="stat-card">
          <h3>{stats.totalProducts}</h3>
          <p>Total Products</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalOrders}</h3>
          <p>Total Orders</p>
        </div>
        <div className="stat-card">
          <h3>{stats.totalUsers}</h3>
          <p>Total Users</p>
        </div>
        <div className="stat-card">
          <h3>${stats.totalRevenue.toFixed(2)}</h3>
          <p>Total Revenue</p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ margin: "2rem 10%" }}>
        <div className="admin-tabs">
          <button
            className={`tab-button ${activeTab === "products" ? "active" : ""}`}
            onClick={() => setActiveTab("products")}
          >
            Products
          </button>
          <button
            className={`tab-button ${activeTab === "orders" ? "active" : ""}`}
            onClick={() => setActiveTab("orders")}
          >
            Orders
          </button>
          <button
            className={`tab-button ${activeTab === "users" ? "active" : ""}`}
            onClick={() => setActiveTab("users")}
          >
            Users
          </button>
        </div>

        {/* Tab Content */}
        <div className="tab-content">
          {activeTab === "products" && <ProductManagement products={products} onProductsChange={fetchDashboardData} />}
          {activeTab === "orders" && <OrderManagement orders={orders} onOrdersChange={fetchDashboardData} />}
          {activeTab === "users" && <UserManagement users={users} onUsersChange={fetchDashboardData} />}
        </div>
      </div>
    </section>
  )
}

// Product Management Component
const ProductManagement = ({ products, onProductsChange }) => {
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingProduct, setEditingProduct] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("")

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !categoryFilter || product.category === categoryFilter
    return matchesSearch && matchesCategory
  })

  const handleDeleteProduct = async (productId) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await axios.delete(`/api/products/${productId}`)
        toast.success("Product deleted successfully")
        onProductsChange()
      } catch (error) {
        toast.error("Failed to delete product")
      }
    }
  }

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
        <h2>Product Management</h2>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          Add New Product
        </button>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: "1rem", marginBottom: "2rem", flexWrap: "wrap" }}>
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ padding: "0.5rem", borderRadius: "5px", border: "1px solid #ddd", flex: "1", minWidth: "200px" }}
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          style={{ padding: "0.5rem", borderRadius: "5px", border: "1px solid #ddd" }}
        >
          <option value="">All Categories</option>
          <option value="coffee">Coffee</option>
          <option value="tea">Tea</option>
          <option value="frappuccino">Frappuccino</option>
          <option value="food">Food</option>
          <option value="merchandise">Merchandise</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Name</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProducts.map((product) => (
              <tr key={product._id}>
                <td>
                  <img
                    src={product.image || "/placeholder.svg"}
                    alt={product.name}
                    style={{ width: "50px", height: "50px", objectFit: "cover", borderRadius: "5px" }}
                  />
                </td>
                <td>{product.name}</td>
                <td style={{ textTransform: "capitalize" }}>{product.category}</td>
                <td>${product.price}</td>
                <td>{product.inventory}</td>
                <td>
                  <span className={`status-badge ${product.inStock ? "active" : "inactive"}`}>
                    {product.inStock ? "In Stock" : "Out of Stock"}
                  </span>
                </td>
                <td>
                  <button
                    className="btn-small btn-secondary"
                    onClick={() => setEditingProduct(product)}
                    style={{ marginRight: "0.5rem" }}
                  >
                    Edit
                  </button>
                  <button className="btn-small btn-danger" onClick={() => handleDeleteProduct(product._id)}>
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Product Modal */}
      {(showAddModal || editingProduct) && (
        <ProductModal
          product={editingProduct}
          onClose={() => {
            setShowAddModal(false)
            setEditingProduct(null)
          }}
          onSave={onProductsChange}
        />
      )}
    </div>
  )
}

// Order Management Component
const OrderManagement = ({ orders, onOrdersChange }) => {
  const [statusFilter, setStatusFilter] = useState("")

  const filteredOrders = orders.filter((order) => !statusFilter || order.status === statusFilter)

  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await axios.put(`/api/orders/${orderId}/status`, { status: newStatus })
      toast.success("Order status updated successfully")
      onOrdersChange()
    } catch (error) {
      toast.error("Failed to update order status")
    }
  }

  return (
    <div>
      <h2>Order Management</h2>

      {/* Status Filter */}
      <div style={{ marginBottom: "2rem" }}>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ padding: "0.5rem", borderRadius: "5px", border: "1px solid #ddd" }}
        >
          <option value="">All Orders</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="preparing">Preparing</option>
          <option value="ready">Ready</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.map((order) => (
              <tr key={order._id}>
                <td>#{order._id.slice(-6)}</td>
                <td>{order.user?.name || "Unknown"}</td>
                <td>{order.items.length} items</td>
                <td>${order.totalAmount.toFixed(2)}</td>
                <td>
                  <span className={`status-badge ${order.status}`}>{order.status}</span>
                </td>
                <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                <td>
                  <select
                    value={order.status}
                    onChange={(e) => handleUpdateOrderStatus(order._id, e.target.value)}
                    style={{ padding: "0.25rem", borderRadius: "3px", border: "1px solid #ddd" }}
                  >
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="preparing">Preparing</option>
                    <option value="ready">Ready</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// User Management Component
const UserManagement = ({ users, onUsersChange }) => {
  const handleToggleUserStatus = async (userId, currentStatus) => {
    try {
      await axios.put(`/api/users/${userId}/status`, { isActive: !currentStatus })
      toast.success(`User ${!currentStatus ? "activated" : "deactivated"} successfully`)
      onUsersChange()
    } catch (error) {
      toast.error("Failed to update user status")
    }
  }

  return (
    <div>
      <h2>User Management</h2>

      <div className="table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td style={{ textTransform: "capitalize" }}>{user.role}</td>
                <td>
                  <span className={`status-badge ${user.isActive ? "active" : "inactive"}`}>
                    {user.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
                <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                <td>
                  <button
                    className={`btn-small ${user.isActive ? "btn-danger" : "btn-primary"}`}
                    onClick={() => handleToggleUserStatus(user._id, user.isActive)}
                  >
                    {user.isActive ? "Deactivate" : "Activate"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

// Product Modal Component
const ProductModal = ({ product, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: product?.name || "",
    description: product?.description || "",
    price: product?.price || "",
    category: product?.category || "coffee",
    image: product?.image || "",
    inventory: product?.inventory || 0,
    inStock: product?.inStock !== false,
    featured: product?.featured || false,
  })
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      if (product) {
        await axios.put(`/api/products/${product._id}`, formData)
        toast.success("Product updated successfully")
      } else {
        await axios.post("/api/products", formData)
        toast.success("Product created successfully")
      }
      onSave()
      onClose()
    } catch (error) {
      toast.error(product ? "Failed to update product" : "Failed to create product")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "600px" }}>
        <h2>{product ? "Edit Product" : "Add New Product"}</h2>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Product Name</label>
            <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
              required
              style={{ width: "100%", padding: "0.75rem", border: "2px solid #ddd", borderRadius: "5px" }}
            />
          </div>

          <div style={{ display: "flex", gap: "1rem" }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label htmlFor="price">Price ($)</label>
              <input
                type="number"
                id="price"
                name="price"
                value={formData.price}
                onChange={handleChange}
                step="0.01"
                min="0"
                required
              />
            </div>

            <div className="form-group" style={{ flex: 1 }}>
              <label htmlFor="category">Category</label>
              <select id="category" name="category" value={formData.category} onChange={handleChange} required>
                <option value="coffee">Coffee</option>
                <option value="tea">Tea</option>
                <option value="frappuccino">Frappuccino</option>
                <option value="food">Food</option>
                <option value="merchandise">Merchandise</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="image">Image URL</label>
            <input type="url" id="image" name="image" value={formData.image} onChange={handleChange} required />
          </div>

          <div className="form-group">
            <label htmlFor="inventory">Inventory Count</label>
            <input
              type="number"
              id="inventory"
              name="inventory"
              value={formData.inventory}
              onChange={handleChange}
              min="0"
              required
            />
          </div>

          <div style={{ display: "flex", gap: "2rem", margin: "1rem 0" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <input type="checkbox" name="inStock" checked={formData.inStock} onChange={handleChange} />
              In Stock
            </label>

            <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <input type="checkbox" name="featured" checked={formData.featured} onChange={handleChange} />
              Featured Product
            </label>
          </div>

          <div className="modal-buttons">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? "Saving..." : product ? "Update Product" : "Create Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AdminDashboard
