"use client"

import { createContext, useContext, useState, useEffect } from "react"
import { toast } from "react-toastify"

const CartContext = createContext()

export const useCart = () => {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([])

  useEffect(() => {
    const savedCart = localStorage.getItem("cart")
    if (savedCart) {
      setCartItems(JSON.parse(savedCart))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cartItems))
  }, [cartItems])

  const buildKey = (product) => {
    const id = product._id || product.id
    const size = product.selectedSize || ""
    const custom =
      product.customizations && product.customizations.length
        ? product.customizations
            .map((c) => `${c.name}:${c.option}`)
            .sort()
            .join("|")
        : ""
    return [id, size, custom].filter(Boolean).join("#")
  }

  const addToCart = (product) => {
    setCartItems((prevItems) => {
      const key = buildKey(product)
      const existingItem = prevItems.find((item) => item.key === key)

      if (existingItem) {
        toast.success("Item quantity updated in cart!")
        return prevItems.map((item) => (item.key === key ? { ...item, quantity: item.quantity + 1 } : item))
      } else {
        toast.success("Item added to cart!")
        return [...prevItems, { ...product, key, quantity: 1 }]
      }
    })
  }

  const removeFromCart = (productIdOrKey) => {
    setCartItems((prevItems) =>
      prevItems.filter((item) => item.key !== productIdOrKey && (item._id || item.id) !== productIdOrKey),
    )
    toast.success("Item removed from cart!")
  }

  const updateQuantity = (productIdOrKey, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productIdOrKey)
      return
    }

    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.key === productIdOrKey || (item._id || item.id) === productIdOrKey ? { ...item, quantity } : item,
      ),
    )
  }

  const clearCart = () => {
    setCartItems([])
    toast.success("Cart cleared!")
  }

  const getCartTotal = () => {
    return cartItems.reduce((total, item) => total + item.price * item.quantity, 0)
  }

  const getCartItemsCount = () => {
    return cartItems.reduce((total, item) => total + item.quantity, 0)
  }

  const value = {
    cartItems,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getCartTotal,
    getCartItemsCount,
  }

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}
