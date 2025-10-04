"use client"

import { useState } from "react"
import { useCart } from "../context/CartContext"
import { useAuth } from "../context/AuthContext"
import { toast } from "react-toastify"
import CheckoutModal from "./CheckoutModal"
import { useNavigate } from "react-router-dom" // add navigate

const Cart = ({ onClose }) => {
  const { cartItems, updateQuantity, removeFromCart, getCartTotal, clearCart } = useCart()
  const { user } = useAuth()
  const [loading, setLoading] = useState(false)
  const [showCheckout, setShowCheckout] = useState(false)
  const [showPayment, setShowPayment] = useState(false)
  const navigate = useNavigate() // navigation hook
  const [deliveryInfo, setDeliveryInfo] = useState({
    type: "pickup",
    address: {
      street: "",
      city: "",
      state: "",
      zipCode: "",
    },
    phoneNumber: "",
    instructions: "",
  })

  const subtotal = getCartTotal()
  const tax = subtotal * 0.08 // 8% tax
  const deliveryFee = deliveryInfo.type === "delivery" ? 3.99 : 0
  const total = subtotal + tax + deliveryFee

  const handleCheckout = () => {
    if (!user) {
      toast.error("Please login to checkout")
      return
    }

    if (cartItems.length === 0) {
      toast.error("Your cart is empty")
      return
    }

    setShowCheckout(true)
  }

  const handlePlaceOrder = async () => {
    // Validate required fields
    if (deliveryInfo.type === "delivery") {
      if (
        !deliveryInfo.address.street ||
        !deliveryInfo.address.city ||
        !deliveryInfo.address.state ||
        !deliveryInfo.address.zipCode
      ) {
        toast.error("Please fill in all delivery address fields")
        return
      }
    }

    if (!deliveryInfo.phoneNumber) {
      toast.error("Please provide a phone number")
      return
    }

    // Prepare order data and show payment modal
    setShowPayment(true)
  }

  const getOrderData = () => ({
    items: cartItems.map((item) => ({
      product: item._id || item.id,
      quantity: item.quantity,
      size: item.selectedSize,
      customizations: item.customizations || [],
    })),
    deliveryInfo,
    notes: deliveryInfo.instructions,
  })

  const handleDeliveryInfoChange = (field, value) => {
    if (field.includes(".")) {
      const [parent, child] = field.split(".")
      setDeliveryInfo((prev) => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value,
        },
      }))
    } else {
      setDeliveryInfo((prev) => ({
        ...prev,
        [field]: value,
      }))
    }
  }

  const goToShop = () => {
    onClose?.()
    navigate("/shop")
  }

  if (showCheckout) {
    return (
      <>
        <div className="modal-overlay" onClick={onClose}>
          <div className="modal checkout-modal" onClick={(e) => e.stopPropagation()}>
            <h2>Checkout</h2>

            {/* Order Summary */}
            <div className="checkout-section">
              <h3>Order Summary</h3>
              <div className="order-summary">
                {cartItems.map((item) => (
                  <div key={`${item.id}-${item.selectedSize}`} className="summary-item">
                    <span>
                      {item.name} {item.selectedSize && `(${item.selectedSize})`} x {item.quantity}
                    </span>
                    <span>${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
                <div className="summary-totals">
                  <div className="summary-item">
                    <span>Subtotal:</span>
                    <span>${subtotal.toFixed(2)}</span>
                  </div>
                  <div className="summary-item">
                    <span>Tax:</span>
                    <span>${tax.toFixed(2)}</span>
                  </div>
                  {deliveryInfo.type === "delivery" && (
                    <div className="summary-item">
                      <span>Delivery Fee:</span>
                      <span>${deliveryFee.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="summary-item total">
                    <span>Total:</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Delivery Options */}
            <div className="checkout-section">
              <h3>Order Type</h3>
              <div className="delivery-options">
                <label className="delivery-option">
                  <input
                    type="radio"
                    name="deliveryType"
                    value="pickup"
                    checked={deliveryInfo.type === "pickup"}
                    onChange={(e) => handleDeliveryInfoChange("type", e.target.value)}
                  />
                  <span>Pickup (Free)</span>
                </label>
                <label className="delivery-option">
                  <input
                    type="radio"
                    name="deliveryType"
                    value="delivery"
                    checked={deliveryInfo.type === "delivery"}
                    onChange={(e) => handleDeliveryInfoChange("type", e.target.value)}
                  />
                  <span>Delivery (+$3.99)</span>
                </label>
              </div>
            </div>

            {/* Delivery Address */}
            {deliveryInfo.type === "delivery" && (
              <div className="checkout-section">
                <h3>Delivery Address</h3>
                <div className="address-form">
                  <input
                    type="text"
                    placeholder="Street Address"
                    value={deliveryInfo.address.street}
                    onChange={(e) => handleDeliveryInfoChange("address.street", e.target.value)}
                    required
                  />
                  <div style={{ display: "flex", gap: "1rem" }}>
                    <input
                      type="text"
                      placeholder="City"
                      value={deliveryInfo.address.city}
                      onChange={(e) => handleDeliveryInfoChange("address.city", e.target.value)}
                      required
                    />
                    <input
                      type="text"
                      placeholder="State"
                      value={deliveryInfo.address.state}
                      onChange={(e) => handleDeliveryInfoChange("address.state", e.target.value)}
                      required
                    />
                    <input
                      type="text"
                      placeholder="ZIP Code"
                      value={deliveryInfo.address.zipCode}
                      onChange={(e) => handleDeliveryInfoChange("address.zipCode", e.target.value)}
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Contact Information */}
            <div className="checkout-section">
              <h3>Contact Information</h3>
              <input
                type="tel"
                placeholder="Phone Number"
                value={deliveryInfo.phoneNumber}
                onChange={(e) => handleDeliveryInfoChange("phoneNumber", e.target.value)}
                required
              />
              <textarea
                placeholder="Special Instructions (Optional)"
                value={deliveryInfo.instructions}
                onChange={(e) => handleDeliveryInfoChange("instructions", e.target.value)}
                rows="3"
              />
            </div>

            <div className="modal-buttons">
              <button className="btn" onClick={() => setShowCheckout(false)}>
                Back to Cart
              </button>
              <button className="btn btn-primary" onClick={handlePlaceOrder} disabled={loading}>
                {loading ? "Processing..." : `Continue to Payment - $${total.toFixed(2)}`}
              </button>
            </div>
          </div>
        </div>

        <CheckoutModal
          isOpen={showPayment}
          onClose={() => setShowPayment(false)}
          orderData={getOrderData()}
          total={total}
        />
      </>
    )
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal cart-modal" onClick={(e) => e.stopPropagation()}>
        <h2>Shopping Cart</h2>

        {cartItems.length === 0 ? (
          <div className="empty-cart">
            <i className="bx bx-shopping-bag" style={{ fontSize: "4rem", color: "#ccc" }}></i>
            <p>Your cart is empty</p>
            <button className="btn btn-primary" onClick={goToShop}>
              Continue Shopping
            </button>
          </div>
        ) : (
          <>
            <div className="cart-items">
              {cartItems.map((item) => (
                <div key={`${item.id}-${item.selectedSize}`} className="cart-item">
                  <img src={item.image || "/placeholder.svg"} alt={item.name} />
                  <div className="cart-item-details">
                    <h4>{item.name}</h4>
                    {item.selectedSize && <p>Size: {item.selectedSize}</p>}
                    {item.customizations && item.customizations.length > 0 && (
                      <div className="customizations">
                        {item.customizations.map((custom, index) => (
                          <small key={index}>
                            {custom.name}: {custom.option}
                            {custom.price > 0 && ` (+$${custom.price})`}
                          </small>
                        ))}
                      </div>
                    )}
                    <p className="item-price">${item.price.toFixed(2)} each</p>
                  </div>
                  <div className="cart-item-controls">
                    <button className="quantity-btn" onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                      -
                    </button>
                    <span className="quantity">{item.quantity}</span>
                    <button className="quantity-btn" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                      +
                    </button>
                    <button className="remove-btn" onClick={() => removeFromCart(item.id)}>
                      <i className="bx bx-trash"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="cart-summary">
              <div className="summary-row">
                <span>Subtotal ({cartItems.reduce((sum, item) => sum + item.quantity, 0)} items):</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Estimated Tax:</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="summary-row total">
                <span>Total:</span>
                <span>${(subtotal + tax).toFixed(2)}</span>
              </div>
            </div>

            <div className="cart-actions">
              <button className="btn" onClick={clearCart}>
                Clear Cart
              </button>
              <button className="btn" onClick={goToShop}>
                Continue Shopping
              </button>
              <button className="btn btn-primary" onClick={handleCheckout}>
                Checkout
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default Cart
