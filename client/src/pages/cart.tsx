import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import "../styles/cart.css"
import { toast } from "react-toastify"

interface MenuItem {
  _id: string
  name: string
  price: number
  imageUrl?: string
}

export default function Cart() {
  const [cart, setCart] = useState<MenuItem[]>([])
  const nav = useNavigate()

  useEffect(() => {
    const storedCart = JSON.parse(localStorage.getItem("cart") || "[]")
    setCart(storedCart)
  }, [])

  const removeItem = (id: string) => {
    const updated = cart.filter(item => item._id !== id)
    setCart(updated)
    localStorage.setItem("cart", JSON.stringify(updated))
    window.dispatchEvent(new Event("storage"))
    toast.info("Item removed from cart")
  }

  if (cart.length === 0)
    return (
      <div className="cart-page">
        <h2>Your cart is empty</h2>
        <button onClick={() => nav("/")}>Go to Home</button>
      </div>
    )

  const total = cart.reduce((acc, item) => acc + item.price, 0)

  return (
    <div className="cart-page">
      <h2>Your Cart</h2>
      <div className="cart-grid">
        {cart.map(item => (
          <div key={item._id} className="cart-item">
            <img src={item.imageUrl || "https://via.placeholder.com/150"} alt={item.name} />
            <div className="cart-info">
              <h3>{item.name}</h3>
              <p>₹{item.price}</p>
              <button className="btn remove-btn" onClick={() => removeItem(item._id)}>
                Remove
              </button>
            </div>
          </div>
        ))}
      </div>
      <h3>Total: ₹{total}</h3>
      <button className="btn checkout-btn" onClick={() => nav('/checkout') }>
        Checkout
      </button>
    </div>
  )
}
