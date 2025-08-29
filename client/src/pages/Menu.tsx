import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../styles/menu.css'
import { toast } from 'react-toastify'

// Define your backend URL here or import from config
const BACKEND_URL = "http://localhost:5000";

interface MenuItem {
  image: any
  _id: string
  name: string
  description?: string
  price: number
  imageUrl?: string
  category?: { _id: string; name: string }
}

export default function Menu() {
  const [menu, setMenu] = useState<MenuItem[]>([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [cart, setCart] = useState<MenuItem[]>([])
  const limit = 12
  const nav = useNavigate()

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/menu?page=${page}&limit=${limit}`)
        if (!res.ok) throw new Error("Failed to fetch menu")
        const data = await res.json()
        setMenu(data.items || [])
        setTotalPages(data.totalPages || 1)
      } catch (err: any) {
        console.error(err)
      }
    }
    fetchMenu()
  }, [page])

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

  return (
    <div className="menu-page">
      <h2>Our Full Menu</h2>
      <div className="menu-grid">
        {menu.map(item => (
          <div key={item._id} className="menu-card">
<img
  src={`${BACKEND_URL}${item.imageUrl}`}
  alt={item.name}
  onError={(e) => {
    if (e.currentTarget.src !== "/fallback.png") {
      e.currentTarget.src = "/fallback.png"
    }
  }}
/>








            <h3>{item.name}</h3>
            <p className="category">{item.category?.name || "Uncategorized"}</p>
            <p>{item.description}</p>
            <div className="price">₹{item.price}</div>
            <div className="menu-card-buttons">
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

      <div className="pagination">
        <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Prev</button>
        <span>Page {page} / {totalPages}</span>
        <button disabled={page >= totalPages} onClick={() => setPage(p => p + 1)}>Next</button>
      </div>
    </div>
  )
}
