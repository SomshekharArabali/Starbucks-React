"use client"

import { useState, useEffect } from "react"
import { PaymentElement, useStripe, useElements } from "@stripe/react-stripe-js"
import { toast } from "react-toastify"

const PaymentForm = ({ total, orderData, onPaymentSuccess, onPaymentError, loading: parentLoading }) => {
  const stripe = useStripe()
  const elements = useElements()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    if (!stripe) return

    const clientSecret = new URLSearchParams(window.location.search).get("payment_intent_client_secret")

    if (!clientSecret) return

    stripe.retrievePaymentIntent(clientSecret).then(({ paymentIntent }) => {
      switch (paymentIntent.status) {
        case "succeeded":
          setMessage("Payment succeeded!")
          break
        case "processing":
          setMessage("Your payment is processing.")
          break
        case "requires_payment_method":
          setMessage("Your payment was not successful, please try again.")
          break
        default:
          setMessage("Something went wrong.")
          break
      }
    })
  }, [stripe])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!stripe || !elements) {
      return
    }

    setLoading(true)
    setMessage(null)

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/order-confirmation`,
        },
        redirect: "if_required",
      })

      if (error) {
        if (error.type === "card_error" || error.type === "validation_error") {
          setMessage(error.message)
          toast.error(error.message)
        } else {
          setMessage("An unexpected error occurred.")
          toast.error("An unexpected error occurred.")
        }
        onPaymentError && onPaymentError(error)
      } else if (paymentIntent && paymentIntent.status === "succeeded") {
        setMessage("Payment succeeded!")
        toast.success("Payment successful!")
        onPaymentSuccess && onPaymentSuccess(paymentIntent)
      }
    } catch (err) {
      console.error("Payment error:", err)
      setMessage("Payment failed. Please try again.")
      toast.error("Payment failed. Please try again.")
      onPaymentError && onPaymentError(err)
    } finally {
      setLoading(false)
    }
  }

  const paymentElementOptions = {
    layout: "tabs",
    paymentMethodOrder: ["card", "apple_pay", "google_pay"],
  }

  return (
    <form id="payment-form" onSubmit={handleSubmit} className="payment-form">
      <div className="payment-section">
        <h3>Payment Information</h3>
        <PaymentElement id="payment-element" options={paymentElementOptions} />
      </div>

      <div className="payment-summary">
        <div className="summary-row">
          <span>Total Amount:</span>
          <span className="total-amount">${total.toFixed(2)}</span>
        </div>
      </div>

      <button
        disabled={loading || !stripe || !elements || parentLoading}
        id="submit"
        className="btn btn-primary payment-submit"
      >
        <span id="button-text">
          {loading || parentLoading ? <div className="spinner" id="spinner"></div> : `Pay $${total.toFixed(2)}`}
        </span>
      </button>

      {message && (
        <div id="payment-message" className={`payment-message ${message.includes("succeeded") ? "success" : "error"}`}>
          {message}
        </div>
      )}
    </form>
  )
}

export default PaymentForm
