"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../context/AuthContext"
import axios from "axios"

const OrderTracking = ({ orderId, onClose }) => {
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const { user } = useAuth()

  useEffect(() => {
    if (orderId) {
      fetchOrder()
      // Set up polling for real-time updates
      const interval = setInterval(fetchOrder, 30000) // Poll every 30 seconds
      return () => clearInterval(interval)
    }
  }, [orderId])

  const fetchOrder = async () => {
    try {
      const response = await axios.get(`/api/orders/${orderId}`)
      setOrder(response.data)
    } catch (error) {
      console.error("Failed to fetch order:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStatusProgress = (status) => {
    const statuses = ["pending", "confirmed", "preparing", "ready", "delivered"]
    const currentIndex = statuses.indexOf(status)
    return ((currentIndex + 1) / statuses.length) * 100
  }

  const getEstimatedTime = () => {
    if (!order) return ""
    const orderTime = new Date(order.createdAt)
    const now = new Date()
    const elapsed = now - orderTime
    const estimatedTotal = 20 * 60 * 1000 // 20 minutes in milliseconds

    if (elapsed >= estimatedTotal) {
      return "Ready soon!"
    }

    const remaining = estimatedTotal - elapsed
    const minutes = Math.ceil(remaining / (60 * 1000))
    return `${minutes} minutes remaining`
  }

  if (loading) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
          <div className="loading-spinner"></div>
          <p>Loading order details...</p>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="modal-overlay" onClick={onClose}>
        <div className="modal" onClick={(e) => e.stopPropagation()}>
          <h2>Order Not Found</h2>
          <p>Unable to load order details.</p>
          <button className="btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal order-tracking-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Order Tracking</h2>
          <button className="close-btn" onClick={onClose}>
            <i className="bx bx-x"></i>
          </button>
        </div>

        <div className="order-info">
          <div className="order-number">
            <h3>Order #{order._id.slice(-6)}</h3>
            <span className="order-date">{new Date(order.createdAt).toLocaleDateString()}</span>
          </div>

          <div className="status-indicator">
            <div className="status-badge" style={{ backgroundColor: getStatusColor(order.status) }}>
              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            </div>
            <div className="estimated-time">{getEstimatedTime()}</div>
          </div>
        </div>

        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${getStatusProgress(order.status)}%` }}></div>
        </div>

        <div className="tracking-timeline">
          {[
            { status: "pending", icon: "bx-receipt", title: "Order Placed", desc: "Your order has been received" },
            {
              status: "confirmed",
              icon: "bx-check",
              title: "Order Confirmed",
              desc: "We've confirmed your order",
            },
            { status: "preparing", icon: "bx-coffee", title: "Preparing", desc: "Your order is being prepared" },
            {
              status: "ready",
              icon: "bx-package",
              title: order.deliveryInfo?.type === "delivery" ? "Out for Delivery" : "Ready for Pickup",
              desc:
                order.deliveryInfo?.type === "delivery" ? "Your order is on the way" : "Your order is ready for pickup",
            },
            {
              status: "delivered",
              icon: "bx-check-circle",
              title: order.deliveryInfo?.type === "delivery" ? "Delivered" : "Completed",
              desc: "Enjoy your order!",
            },
          ].map((step, index) => (
            <div
              key={step.status}
              className={`timeline-step ${
                ["pending", "confirmed", "preparing", "ready", "delivered"].indexOf(order.status) >= index
                  ? "completed"
                  : ""
              } ${order.status === step.status ? "current" : ""}`}
            >
              <div className="step-icon">
                <i className={`bx ${step.icon}`}></i>
              </div>
              <div className="step-content">
                <h4>{step.title}</h4>
                <p>{step.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="order-items-summary">
          <h4>Order Items ({order.items.length})</h4>
          <div className="items-list">
            {order.items.slice(0, 3).map((item, index) => (
              <div key={index} className="item-summary">
                <img src={item.image || "/placeholder.svg"} alt={item.name} />
                <span>
                  {item.name} x {item.quantity}
                </span>
              </div>
            ))}
            {order.items.length > 3 && <span className="more-items">+{order.items.length - 3} more items</span>}
          </div>
        </div>

        <div className="tracking-actions">
          <button className="btn" onClick={onClose}>
            Close
          </button>
          {order.status === "ready" && order.deliveryInfo?.type === "pickup" && (
            <button className="btn btn-primary">Get Directions</button>
          )}
        </div>
      </div>
    </div>
  )
}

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

export default OrderTracking
