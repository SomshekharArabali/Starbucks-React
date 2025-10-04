const express = require("express")
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY)
const { authenticateToken } = require("../middleware/auth")
const Order = require("../models/Order")
const User = require("../models/User")
const router = express.Router()

// Create payment intent
router.post("/create-payment-intent", authenticateToken, async (req, res) => {
  try {
    const { amount, currency = "usd", orderId } = req.body

    if (!amount || amount < 50) {
      // Minimum $0.50
      return res.status(400).json({ message: "Invalid amount" })
    }

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(amount * 100), // Convert to cents
      currency,
      metadata: {
        userId: req.user.id,
        orderId: orderId || "pending",
      },
      automatic_payment_methods: {
        enabled: true,
      },
    })

    res.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    })
  } catch (error) {
    console.error("Payment intent creation error:", error)
    res.status(500).json({ message: "Failed to create payment intent" })
  }
})

// Confirm payment and create order
router.post("/confirm-payment", authenticateToken, async (req, res) => {
  try {
    const { paymentIntentId, orderData } = req.body

    // Retrieve payment intent from Stripe
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId)

    if (paymentIntent.status !== "succeeded") {
      return res.status(400).json({ message: "Payment not completed" })
    }

    // Create order with payment information
    const order = new Order({
      ...orderData,
      user: req.user.id,
      payment: {
        paymentIntentId,
        amount: paymentIntent.amount / 100,
        status: "completed",
        method: "stripe",
      },
      status: "confirmed",
    })

    await order.save()
    await order.populate("items.product user")

    res.json({
      success: true,
      order,
      message: "Payment successful and order created",
    })
  } catch (error) {
    console.error("Payment confirmation error:", error)
    res.status(500).json({ message: "Failed to confirm payment" })
  }
})

// Stripe webhook handler
router.post("/webhook", async (req, res) => {
  const sig = req.headers["stripe-signature"]
  let event

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err) {
    console.error("Webhook signature verification failed:", err.message)
    return res.status(400).send(`Webhook Error: ${err.message}`)
  }

  try {
    switch (event.type) {
      case "payment_intent.succeeded":
        const paymentIntent = event.data.object
        console.log("Payment succeeded:", paymentIntent.id)

        // Update order status if needed
        const order = await Order.findOne({
          "payment.paymentIntentId": paymentIntent.id,
        })

        if (order && order.status === "pending") {
          order.status = "confirmed"
          order.payment.status = "completed"
          await order.save()
        }
        break

      case "payment_intent.payment_failed":
        const failedPayment = event.data.object
        console.log("Payment failed:", failedPayment.id)

        // Update order status
        const failedOrder = await Order.findOne({
          "payment.paymentIntentId": failedPayment.id,
        })

        if (failedOrder) {
          failedOrder.status = "cancelled"
          failedOrder.payment.status = "failed"
          await failedOrder.save()
        }
        break

      default:
        console.log(`Unhandled event type ${event.type}`)
    }

    res.json({ received: true })
  } catch (error) {
    console.error("Webhook handler error:", error)
    res.status(500).json({ error: "Webhook handler failed" })
  }
})

// Get payment methods for user
router.get("/payment-methods", authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)

    if (!user.stripeCustomerId) {
      return res.json({ paymentMethods: [] })
    }

    const paymentMethods = await stripe.paymentMethods.list({
      customer: user.stripeCustomerId,
      type: "card",
    })

    res.json({ paymentMethods: paymentMethods.data })
  } catch (error) {
    console.error("Get payment methods error:", error)
    res.status(500).json({ message: "Failed to retrieve payment methods" })
  }
})

module.exports = router
