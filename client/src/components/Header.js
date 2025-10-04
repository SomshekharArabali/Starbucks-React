"use client"

import { useState } from "react"
import { useAuth } from "../context/AuthContext"
import { useCart } from "../context/CartContext"
import { useNavigate } from "react-router-dom"

const Header = ({ setShowAuthModal, setAuthMode, setShowCart }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const { getCartItemsCount } = useCart()
  const navigate = useNavigate()

  const handleAuthClick = (mode) => {
    setAuthMode(mode)
    setShowAuthModal(true)
    setIsMenuOpen(false)
  }

  const handleCartClick = () => {
    setShowCart(true)
    setIsMenuOpen(false)
  }

  const handleNav = (target) => {
    setIsMenuOpen(false)
    if (target === "shop") {
      navigate("/shop")
      return
    }
    // for home and other sections, go to home first then scroll (after DOM paints)
    navigate("/")
    const tryScroll = () => {
      const el = document.getElementById(target)
      if (el) el.scrollIntoView({ behavior: "smooth" })
    }
    // small delay to allow route render before scrolling
    setTimeout(tryScroll, 50)
  }

  const handleDashboardClick = () => {
    if (user?.role === "admin") {
      navigate("/admin")
    } else {
      navigate("/dashboard")
    }
    setIsMenuOpen(false)
  }

  return (
    <header className="header">
      <a
        href="#"
        className="logo"
        onClick={(e) => {
          e.preventDefault()
          handleNav("home")
        }}
      >
        <img src="/images/logo.png" alt="Starbucks Logo" />
      </a>

      <div
        className={`bx bx-menu ${isMenuOpen ? "bx-x" : ""}`}
        id="menu-icon"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
      ></div>

      <ul className={`navb ${isMenuOpen ? "active" : ""}`}>
        <li>
          <a onClick={() => handleNav("home")}>Home</a>
        </li>
        <li>
          <a onClick={() => handleNav("shop")}>Shop</a>
        </li>
        <li>
          <a onClick={() => handleNav("delivery")}>Delivery</a>
        </li>
        <li>
          <a onClick={() => handleNav("app")}>App</a>
        </li>
        <li>
          <a onClick={() => handleNav("about")}>About</a>
        </li>
        <li>
          <a onClick={() => handleNav("contact")}>Contact</a>
        </li>
        {user && (
          <li>
            <a onClick={handleDashboardClick}>{user.role === "admin" ? "Admin Panel" : "Dashboard"}</a>
          </li>
        )}
      </ul>

      <div className="auth-buttons">
        <div className="cart-icon" onClick={handleCartClick}>
          <i className="bx bx-shopping-bag"></i>
          {getCartItemsCount() > 0 && <span className="cart-count">{getCartItemsCount()}</span>}
        </div>

        {user ? (
          <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
            <span style={{ color: "var(--second-color)", fontWeight: "500" }}>
              Welcome, {user.name}
              {user.role === "admin" && <span style={{ color: "var(--main-color)" }}> (Admin)</span>}
            </span>
            <button className="btn" onClick={logout}>
              Logout
            </button>
          </div>
        ) : (
          <>
            <button className="btn" onClick={() => handleAuthClick("login")}>
              Login
            </button>
            <button className="btn btn-primary" onClick={() => handleAuthClick("register")}>
              Sign Up
            </button>
          </>
        )}
      </div>
    </header>
  )
}

export default Header
