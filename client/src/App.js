"use client"

import { useState } from "react"
import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { ToastContainer } from "react-toastify"
import "react-toastify/dist/ReactToastify.css"

// Components
import Header from "./components/Header"
import Home from "./components/Home"
import Shop from "./components/Shop"
import Delivery from "./components/Delivery"
import AppSection from "./components/AppSection"
import About from "./components/About"
import Contact from "./components/Contact"
import AuthModal from "./components/AuthModal"
import Cart from "./components/Cart"
import Dashboard from "./components/Dashboard"
import AdminDashboard from "./components/AdminDashboard"
import OrderConfirmation from "./components/OrderConfirmation"

// Context
import { AuthProvider } from "./context/AuthContext"
import { CartProvider } from "./context/CartContext"

// Styles
import "./index.css"

function App() {
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authMode, setAuthMode] = useState("login") // 'login' or 'register'
  const [showCart, setShowCart] = useState(false)

  return (
    <AuthProvider>
      <CartProvider>
        <Router>
          <div className="App">
            <Header setShowAuthModal={setShowAuthModal} setAuthMode={setAuthMode} setShowCart={setShowCart} />

            <Routes>
              <Route
                path="/"
                element={
                  <>
                    <Home />
                    <Delivery />
                    <AppSection />
                    <About />
                    <Contact />
                  </>
                }
              />
              <Route path="/shop" element={<Shop />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/order-confirmation/:orderId" element={<OrderConfirmation />} />
            </Routes>

            {showCart && <Cart onClose={() => setShowCart(false)} />}

            {showAuthModal && (
              <AuthModal
                mode={authMode}
                onClose={() => setShowAuthModal(false)}
                onSwitchMode={(mode) => setAuthMode(mode)}
              />
            )}

            <ToastContainer
              position="top-right"
              autoClose={3000}
              hideProgressBar={false}
              newestOnTop={false}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
            />
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  )
}

export default App
