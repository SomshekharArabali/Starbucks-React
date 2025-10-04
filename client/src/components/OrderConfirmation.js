"use client"

import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import axios from "axios"

const OrderConfirmation = () => {
  const { orderId } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      navigate("/")
      return
    }
    fetchOrder()
  }, [orderId, user])

  const fetchOrder = async () => {
    try {
      const response = await axios.get(`/api/orders/${orderId}`)
      setOrder(response.data)
    } catch (error) {
      console.error("Failed to fetch order:", error)
      navigate("/dashboard")
    } finally {
      setLoading(false)
    }
  }

  const getEstimatedTime = () => {
    if (!order) return ""
    const orderTime = new Date(order.createdAt)
    const estimatedTime = new Date(orderTime.getTime() + 20 * 60000) // 20 minutes
    return estimatedTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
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

  if (loading) {
    return (
      <div className="order-confirmation-loading">
        <div className="loading-spinner"></div>
        <p>Loading your order...</p>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="order-not-found">
        <h2>Order Not Found</h2>
        <p>We couldn't find your order. Please check your order number.</p>
        <button className="btn btn-primary" onClick={() => navigate("/dashboard")}>
          Go to Dashboard
        </button>
      </div>
    )
  }

  return (
    <div className="order-confirmation">
      <div className="confirmation-header">
        <div className="success-icon">
          <i className="bx bx-check-circle"></i>
        </div>
        <h1>Order Confirmed!</h1>
        <p>Thank you for your order. We're preparing your items now.</p>
      </div>

      <div className="order-details-card">
        <div className="order-header">
          <h2>Order #{order._id.slice(-6)}</h2>
          <div className="order-status" style={{ backgroundColor: getStatusColor(order.status) }}>
            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
          </div>
        </div>

        <div className="order-info">
          <div className="info-section">
            <h3>Order Information</h3>
            <p>
              <strong>Order Type:</strong> {order.deliveryInfo?.type === "delivery" ? "Delivery" : "Pickup"}
            </p>
            <p>
              <strong>Estimated {order.deliveryInfo?.type === "delivery" ? "Delivery" : "Ready"} Time:</strong>{" "}
              {getEstimatedTime()}
            </p>
            {order.deliveryInfo?.type === "delivery" && order.deliveryInfo?.address && (
              <p>
                <strong>Delivery Address:</strong>
                <br />
                {order.deliveryInfo.address.street}
                <br />
                {order.deliveryInfo.address.city}, {order.deliveryInfo.address.state}{" "}
                {order.deliveryInfo.address.zipCode}
              </p>
            )}
            {order.deliveryInfo?.phoneNumber && (
              <p>
                <strong>Contact:</strong> {order.deliveryInfo.phoneNumber}
              </p>
            )}
          </div>

          <div className="items-section">
            <h3>Order Items</h3>
            <div className="order-items">
              {order.items.map((item, index) => (
                <div key={index} className="order-item">
                  <img src={item.image || "/placeholder.svg"} alt={item.name} />
                  <div className="item-details">
                    <h4>{item.name}</h4>
                    {item.size && <p>Size: {item.size}</p>}
                    {item.customizations && item.customizations.length > 0 && (
                      <div className="customizations">
                        {item.customizations.map((custom, idx) => (
                          <small key={idx}>
                            {custom.name}: {custom.option}
                          </small>
                        ))}
                      </div>
                    )}
                    <p>Quantity: {item.quantity}</p>
                  </div>
                  <div className="item-price">${(item.price * item.quantity).toFixed(2)}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="order-summary">
            <h3>Order Summary</h3>
            <div className="summary-row">
              <span>Subtotal:</span>
              <span>${(order.totalAmount - order.tax).toFixed(2)}</span>
            </div>
            <div className="summary-row">
              <span>Tax:</span>
              <span>${order.tax.toFixed(2)}</span>
            </div>
            {order.deliveryInfo?.type === "delivery" && (
              <div className="summary-row">
                <span>Delivery Fee:</span>
                <span>$3.99</span>
              </div>
            )}
            <div className="summary-row total">
              <span>Total:</span>
              <span>${order.totalAmount.toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="order-actions">
          <button className="btn" onClick={() => navigate("/dashboard")}>
            View All Orders
          </button>
          <button className="btn btn-primary" onClick={() => window.print()}>
            Print Receipt
          </button>
        </div>
      </div>

      <div className="order-tracking">
        <h3>Order Status</h3>
        <div className="status-timeline">
          <div
            className={`status-step ${["pending", "confirmed", "preparing", "ready", "delivered"].includes(order.status) ? "completed" : ""}`}
          >
            <div className="step-icon">
              <i className="bx bx-receipt"></i>
            </div>
            <div className="step-content">
              <h4>Order Placed</h4>
              <p>Your order has been received</p>
            </div>
          </div>

          <div
            className={`status-step ${["confirmed", "preparing", "ready", "delivered"].includes(order.status) ? "completed" : ""}`}
          >
            <div className="step-icon">
              <i className="bx bx-check"></i>
            </div>
            <div className="step-content">
              <h4>Order Confirmed</h4>
              <p>We've confirmed your order</p>
            </div>
          </div>

          <div
            className={`status-step ${["preparing", "ready", "delivered"].includes(order.status) ? "completed" : ""}`}
          >
            <div className="step-icon">
              <i className="bx bx-coffee"></i>
            </div>
            <div className="step-content">
              <h4>Preparing</h4>
              <p>Your order is being prepared</p>
            </div>
          </div>

          <div className={`status-step ${["ready", "delivered"].includes(order.status) ? "completed" : ""}`}>
            <div className="step-icon">
              <i className="bx bx-package"></i>
            </div>
            <div className="step-content">
              <h4>{order.deliveryInfo?.type === "delivery" ? "Out for Delivery" : "Ready for Pickup"}</h4>
              <p>
                {order.deliveryInfo?.type === "delivery"
                  ? "Your order is on the way"
                  : "Your order is ready for pickup"}
              </p>
            </div>
          </div>

          <div className={`status-step ${order.status === "delivered" ? "completed" : ""}`}>
            <div className="step-icon">
              <i className="bx bx-check-circle"></i>
            </div>
            <div className="step-content">
              <h4>{order.deliveryInfo?.type === "delivery" ? "Delivered" : "Completed"}</h4>
              <p>Enjoy your order!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default OrderConfirmation
