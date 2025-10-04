"use client"

import { useState } from "react"
import { useCart } from "../context/CartContext"
import { useAuth } from "../context/AuthContext"
import { toast } from "react-toastify"

const ProductCard = ({ product, isAdmin = false, onEdit, onDelete }) => {
  const [showCustomization, setShowCustomization] = useState(false)
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || null)
  const [selectedCustomizations, setSelectedCustomizations] = useState([])
  const { addToCart } = useCart()
  const { user } = useAuth()

  const renderStars = (rating) => {
    const stars = []
    const fullStars = Math.floor(rating)
    const hasHalfStar = rating % 1 !== 0

    for (let i = 0; i < fullStars; i++) {
      stars.push(<i key={i} className="bx bxs-star"></i>)
    }

    if (hasHalfStar) {
      stars.push(<i key="half" className="bx bxs-star-half"></i>)
    }

    return stars
  }

  const calculatePrice = () => {
    const basePrice = selectedSize ? selectedSize.price : product.price
    const customizationPrice = selectedCustomizations.reduce((sum, custom) => sum + (custom.price || 0), 0)
    return basePrice + customizationPrice
  }

  const handleAddToCart = () => {
    if (!user) {
      toast.info("Please log in to add items to your cart.")
      return
    }

    const cartItem = {
      ...product,
      price: calculatePrice(),
      selectedSize: selectedSize?.name,
      customizations: selectedCustomizations,
    }
    addToCart(cartItem)
    setShowCustomization(false)
  }

  const handleCustomizationChange = (customizationName, option) => {
    setSelectedCustomizations((prev) => {
      const filtered = prev.filter((c) => c.name !== customizationName)
      return [...filtered, { name: customizationName, option: option.name, price: option.price }]
    })
  }

  return (
    <>
      <div className="product-card">
        <div className="product-image">
          <img src={product.image || "/placeholder.svg"} alt={product.name} loading="lazy" />
          {!product.inStock && <div className="out-of-stock-overlay">Out of Stock</div>}
          {product.featured && <div className="featured-badge">Featured</div>}
        </div>

        <div className="product-info">
          <div className="stars">{renderStars(product.rating || 0)}</div>
          <h3>{product.name}</h3>
          <p className="product-description">{product.description}</p>
          <div className="product-price">${product.price}</div>

          {product.nutritionalInfo && (
            <div className="nutritional-info">
              <small>
                {product.nutritionalInfo.calories} cal | {product.nutritionalInfo.caffeine}mg caffeine
              </small>
            </div>
          )}

          <div className="product-actions">
            {isAdmin ? (
              <>
                <button className="btn btn-secondary" onClick={() => onEdit(product)}>
                  Edit
                </button>
                <button className="btn btn-danger" onClick={() => onDelete(product._id)}>
                  Delete
                </button>
              </>
            ) : (
              <>
                {product.sizes && product.sizes.length > 0 ? (
                  <button
                    className="btn btn-primary"
                    onClick={() => (user ? setShowCustomization(true) : toast.info("Please log in first."))}
                    disabled={!product.inStock}
                  >
                    {user ? "Customize & Add" : "Log in to add"}
                  </button>
                ) : (
                  <button
                    className="btn btn-primary"
                    onClick={handleAddToCart}
                    disabled={!product.inStock || !user}
                    title={!user ? "Please log in first" : "Add to Cart"}
                  >
                    {user ? "Add to Cart" : "Log in to add"}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Customization Modal */}
      {showCustomization && (
        <div className="modal-overlay" onClick={() => setShowCustomization(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Customize {product.name}</h2>

            {/* Size Selection */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="customization-section">
                <h3>Size</h3>
                <div className="size-options">
                  {product.sizes.map((size) => (
                    <label key={size.name} className="size-option">
                      <input
                        type="radio"
                        name="size"
                        value={size.name}
                        checked={selectedSize?.name === size.name}
                        onChange={() => setSelectedSize(size)}
                      />
                      <span>
                        {size.name.charAt(0).toUpperCase() + size.name.slice(1)} - ${size.price}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Customizations */}
            {product.customizations &&
              product.customizations.map((customization) => (
                <div key={customization.name} className="customization-section">
                  <h3>{customization.name}</h3>
                  <div className="customization-options">
                    {customization.options.map((option) => (
                      <label key={option.name} className="customization-option">
                        <input
                          type="radio"
                          name={customization.name}
                          value={option.name}
                          onChange={() => handleCustomizationChange(customization.name, option)}
                        />
                        <span>
                          {option.name} {option.price > 0 && `(+$${option.price})`}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}

            <div className="customization-total">
              <h3>Total: ${calculatePrice().toFixed(2)}</h3>
            </div>

            <div className="modal-buttons">
              <button className="btn" onClick={() => setShowCustomization(false)}>
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleAddToCart}>
                Add to Cart
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default ProductCard
