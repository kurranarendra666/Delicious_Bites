import { useEffect, useState } from "react"
import { useParams, useNavigate } from "react-router-dom"
import '../styles/product.css'
import { toast } from "react-toastify"

interface MenuItem {
  _id: string
  name: string
  description?: string
  price: number
  imageUrl?: string
  category?: { _id: string; name: string }
}

const BACKEND_URL = "http://localhost:5000"

export default function Product() {
  const { id } = useParams()
  const nav = useNavigate()
  const [item, setItem] = useState<MenuItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [inCart, setInCart] = useState(false)
  const [user, setUser] = useState<any>(null)

  // Load logged-in user from localStorage
  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) setUser(JSON.parse(storedUser))
  }, [])

  // Listen for user changes in other tabs
  useEffect(() => {
    const listener = () => {
      const storedUser = localStorage.getItem('user')
      setUser(storedUser ? JSON.parse(storedUser) : null)
    }
    window.addEventListener('storage', listener)
    return () => window.removeEventListener('storage', listener)
  }, [])

  // Fetch product item
  useEffect(() => {
    const cachedItem = localStorage.getItem(`product-${id}`)
    if (cachedItem) {
      setItem(JSON.parse(cachedItem))
      setLoading(false)
    } else {
      fetchItem()
    }

    async function fetchItem() {
      try {
        const res = await fetch(`${BACKEND_URL}/api/menu/${id}`)
        if (!res.ok) throw new Error("Item not found")
        const data = await res.json()
        setItem(data)
        localStorage.setItem(`product-${id}`, JSON.stringify(data))
      } catch (err: any) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
  }, [id])

  // Check if item is already in cart
  useEffect(() => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]')
    if (item && cart.some((i: MenuItem) => i._id === item._id)) {
      setInCart(true)
    } else {
      setInCart(false)
    }
  }, [item])

  const handleCartToggle = () => {
    if (!user) {
      toast.warning("Please login first to add items to cart")
      nav("/login")
      return
    }

    const cart = JSON.parse(localStorage.getItem('cart') || '[]')

    if (inCart) {
      const updated = cart.filter((i: MenuItem) => i._id !== item!._id)
      localStorage.setItem('cart', JSON.stringify(updated))
      setInCart(false)
      toast.info("Item removed from cart")
    } else {
      localStorage.setItem('cart', JSON.stringify([...cart, item]))
      setInCart(true)
      toast.success("Item added to cart")
    }

    window.dispatchEvent(new Event('storage'))
  }

  if (loading) return <p>Loading...</p>
  if (error) return <p className="text-red-500">{error}</p>
  if (!item) return null

  return (
    <div className="product-page">
      <h1>{item.name}</h1>
      <p className="category">{item.category?.name || "Uncategorized"}</p>
      <img
        src={
          item.imageUrl
            ? `${BACKEND_URL}/images/${item.imageUrl.split('/').pop()}`
            : 'https://via.placeholder.com/400x300'
        }
        alt={item.name}
      />
      <p>{item.description}</p>
      <p className="price">₹{item.price}</p>
      <button className="back-btn" onClick={() => nav(-1)}>← Back</button>
      <button className={`btn-cart ${inCart ? 'remove' : 'add'}`} onClick={handleCartToggle}>
        {inCart ? "Remove from Cart" : "Add to Cart"}
      </button>
    </div>
  )
}
