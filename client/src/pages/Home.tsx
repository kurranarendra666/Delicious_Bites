import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import '../styles/Home.css'
import { toast } from "react-toastify"

interface MenuItem {
  image: any
  _id: string
  name: string
  description: string
  price: number
  category?: { _id: string; name: string }
  imageUrl?: string
}

const BACKEND_URL = "http://localhost:5000" // Your backend URL

export default function Home() {
  const [menu, setMenu] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const nav = useNavigate()
  const [cart, setCart] = useState<MenuItem[]>([])

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/menu/home`)
        if (!res.ok) throw new Error("Failed to fetch menu")
        const data = await res.json()
        setMenu(data)
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    fetchMenu()
  }, [])

  useEffect(() => {
    const storedCart = JSON.parse(localStorage.getItem("cart") || "[]")
    setCart(storedCart)
  }, [])

  useEffect(() => {
    const listener = () => {
      const storedCart = JSON.parse(localStorage.getItem("cart") || "[]")
      setCart(storedCart)
    }
    window.addEventListener("storage", listener)
    return () => window.removeEventListener("storage", listener)
  }, [])

  const addToCart = (item: MenuItem) => {
    const storedUser = localStorage.getItem("user")
    if (!storedUser) {
      toast.warning("Please login first to add items to cart!")
      nav("/login")
      return
    }

    const exists = cart.find(c => c._id === item._id)
    let updatedCart
    if (exists) {
      updatedCart = cart.filter(c => c._id !== item._id)
      toast.info(`${item.name} removed from cart`)
    } else {
      updatedCart = [...cart, item]
      toast.success(`${item.name} added to cart!`)
    }

    localStorage.setItem("cart", JSON.stringify(updatedCart))
    setCart(updatedCart)
    window.dispatchEvent(new Event("storage"))
  }

  const isInCart = (id: string) => cart.some(c => c._id === id)

  if (loading) return <p className="text-center mt-6">Loading menu...</p>
  if (error) return <p className="text-red-500 text-center mt-6">{error}</p>
  if (menu.length === 0) return <p className="text-center mt-6">No items found</p>

  return (
    <div className="home-page">
      <h1 className="title">Popular Dishes</h1>
      <div className="home-grid">
        {menu.map(item => (
          <div key={item._id} className="home-card">
<img
  src={`${BACKEND_URL}${item.imageUrl}`}
  alt={item.name}
  onError={(e) => {
    if (e.currentTarget.src !== "/fallback.png") {
      e.currentTarget.src = "/fallback.png"
    }
  }}
/>
            <h2>{item.name}</h2>
            <p className="category">{item.category?.name || "Uncategorized"}</p>
            <p>{item.description}</p>
            <p className="price">₹{item.price}</p>
            <div className="home-card-buttons">
              <button className="btn view-btn" onClick={() => nav(`/product/${item._id}`)}>
                View
              </button>
              <button
                className={`btn ${isInCart(item._id) ? "remove-btn" : "add-btn"}`}
                onClick={() => addToCart(item)}
              >
                {isInCart(item._id) ? "Remove from Cart" : "Add to Cart"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
