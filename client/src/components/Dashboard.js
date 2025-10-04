"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../context/AuthContext"
import { useNavigate } from "react-router-dom"
import axios from "axios"
import OrderTracking from "./OrderTracking"

const Dashboard = () => {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [orders, setOrders] = useState([])
  const [loadingOrders, setLoadingOrders] = useState(true)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [statusFilter, setStatusFilter] = useState("")

  useEffect(() => {
    if (!loading && !user) {
      navigate("/")
    }
  }, [user, loading, navigate])

  useEffect(() => {
    if (user) {
      fetchOrders()
    }
  }, [user])

  const fetchOrders = async () => {
    try {
      const response = await axios.get("/api/orders/user")
      setOrders(response.data.orders || [])
    } catch (error) {
      console.error("Failed to fetch orders:", error)
    } finally {
      setLoadingOrders(false)
    }
  }

  const filteredOrders = orders.filter((order) => !statusFilter || order.status === statusFilter)

  const getStatusColor = (status) => {
    const colors = {
      pending: "#ffc107",
      confirmed: "#17a2b8",
      preparing: "#fd7e14",
      ready: "#28a745",
      delivered: "#28a745",
      cancelled: "#dc3545",
    }
    return colors[status] || "#6c757d"
  }

  const getOrderStatusText = (order) => {
    const statusTexts = {
      pending: "Order Placed",
      confirmed: "Order Confirmed",
      preparing: "Being Prepared",
      ready: order.deliveryInfo?.type === "delivery" ? "Out for Delivery" : "Ready for Pickup",
      delivered: order.deliveryInfo?.type === "delivery" ? "Delivered" : "Completed",
      cancelled: "Cancelled",
    }
    return statusTexts[order.status] || order.status
  }

  if (loading) {
    return <div style={{ padding: "100px 10%", textAlign: "center" }}>Loading...</div>
  }

  if (!user) {
    return null
  }

  return (
    <section style={{ paddingTop: "100px", minHeight: "100vh", background: "#f8f9fa" }}>
      <div className="heading">
        <span>Welcome Back</span>
        <h1>{user.name}'s Dashboard</h1>
      </div>

      <div className="dashboard-container">
        <div className="dashboard-header">
          <h2>Your Orders</h2>
          <div className="order-filters">
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="filter-select">
              <option value="">All Orders</option>
              <option value="pending">Pending</option>
              <option value="confirmed">Confirmed</option>
              <option value="preparing">Preparing</option>
              <option value="ready">Ready</option>
              <option value="delivered">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>
        </div>

        {loadingOrders ? (
          <div className="loading-state">
            <div className="loading-spinner"></div>
            <p>Loading your orders...</p>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="empty-state">
            <i className="bx bx-receipt" style={{ fontSize: "4rem", color: "#ccc" }}></i>
            <h3>No orders found</h3>
            <p>{statusFilter ? `No ${statusFilter} orders found.` : "You haven't placed any orders yet."}</p>
            <button className="btn btn-primary" onClick={() => navigate("/")}>
              Start Shopping
            </button>
          </div>
        ) : (
          <div className="orders-grid">
            {filteredOrders.map((order) => (
              <div key={order._id} className="order-card">
                <div className="order-header">
                  <div className="order-info">
                    <h3>Order #{order._id.slice(-6)}</h3>
                    <p className="order-date">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div className="order-status" style={{ backgroundColor: getStatusColor(order.status) }}>
                    {getOrderStatusText(order)}
                  </div>
                </div>

                <div className="order-items">
                  <div className="items-preview">
                    {order.items.slice(0, 2).map((item, index) => (
                      <div key={index} className="item-preview">
                        <img src={item.image || "/placeholder.svg"} alt={item.name} />
                        <div className="item-info">
                          <span className="item-name">{item.name}</span>
                          <span className="item-quantity">x {item.quantity}</span>
                        </div>
                      </div>
                    ))}
                    {order.items.length > 2 && <div className="more-items">+{order.items.length - 2} more items</div>}
                  </div>
                </div>

                <div className="order-details">
                  <div className="order-type">
                    <i className={`bx ${order.deliveryInfo?.type === "delivery" ? "bx-car" : "bx-store"}`}></i>
                    <span>{order.deliveryInfo?.type === "delivery" ? "Delivery" : "Pickup"}</span>
                  </div>
                  <div className="order-total">
                    <strong>${order.totalAmount.toFixed(2)}</strong>
                  </div>
                </div>

                <div className="order-actions">
                  <button className="btn btn-secondary" onClick={() => setSelectedOrder(order._id)}>
                    Track Order
                  </button>
                  <button className="btn" onClick={() => navigate(`/order-confirmation/${order._id}`)}>
                    View Details
                  </button>
                  {order.status === "delivered" && <button className="btn btn-primary">Reorder</button>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedOrder && <OrderTracking orderId={selectedOrder} onClose={() => setSelectedOrder(null)} />}
    </section>
  )
}

export default Dashboard
