"use client"

import { useState, useEffect } from "react"
import { loadStripe } from "@stripe/stripe-js"
import { Elements } from "@stripe/react-stripe-js"
import PaymentForm from "./PaymentForm"
import { useAuth } from "../context/AuthContext"
import { useCart } from "../context/CartContext"
import axios from "axios"
import { toast } from "react-toastify"

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY)

const CheckoutModal = ({ isOpen, onClose, orderData, total }) => {
  const { user } = useAuth()
  const { clearCart } = useCart()
  const [clientSecret, setClientSecret] = useState("")
  const [paymentIntentId, setPaymentIntentId] = useState("")
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (isOpen && total > 0) {
      createPaymentIntent()
    }
  }, [isOpen, total])

  const createPaymentIntent = async () => {
    setLoading(true)
    try {
      const response = await axios.post("/api/payments/create-payment-intent", {
        amount: total,
        currency: "usd",
      })

      setClientSecret(response.data.clientSecret)
      setPaymentIntentId(response.data.paymentIntentId)
    } catch (error) {
      console.error("Error creating payment intent:", error)
      toast.error("Failed to initialize payment. Please try again.")
    } finally {
      setLoading(false)
    }
  }

  const handlePaymentSuccess = async (paymentIntent) => {
    setLoading(true)
    try {
      const response = await axios.post("/api/payments/confirm-payment", {
        paymentIntentId: paymentIntent.id,
        orderData,
      })

      if (response.data.success) {
        clearCart()
        toast.success("Order placed successfully!")
        onClose()
        // Redirect to order confirmation
        window.location.href = `/order-confirmation/${response.data.order._id}`
      }
    } catch (error) {
      console.error("Error confirming payment:", error)
      toast.error("Payment succeeded but order creation failed. Please contact support.")
    } finally {
      setLoading(false)
    }
  }

  const handlePaymentError = (error) => {
    console.error("Payment error:", error)
    // Error handling is done in PaymentForm component
  }

  const appearance = {
    theme: "stripe",
    variables: {
      colorPrimary: "#00704a",
      colorBackground: "#ffffff",
      colorText: "#30313d",
      colorDanger: "#df1b41",
      fontFamily: "Ideal Sans, system-ui, sans-serif",
      spacingUnit: "2px",
      borderRadius: "4px",
    },
  }

  const options = {
    clientSecret,
    appearance,
  }

  if (!isOpen) return null

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal checkout-payment-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Complete Your Payment</h2>
          <button className="close-btn" onClick={onClose}>
            <i className="bx bx-x"></i>
          </button>
        </div>

        <div className="modal-content">
          {loading && !clientSecret ? (
            <div className="loading-payment">
              <div className="spinner"></div>
              <p>Initializing payment...</p>
            </div>
          ) : clientSecret ? (
            <Elements options={options} stripe={stripePromise}>
              <PaymentForm
                total={total}
                orderData={orderData}
                onPaymentSuccess={handlePaymentSuccess}
                onPaymentError={handlePaymentError}
                loading={loading}
              />
            </Elements>
          ) : (
            <div className="payment-error">
              <p>Failed to initialize payment. Please try again.</p>
              <button className="btn btn-primary" onClick={createPaymentIntent}>
                Retry
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CheckoutModal
