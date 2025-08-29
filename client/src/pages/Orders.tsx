import { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import '../styles/orders.css'

export default function Orders() {
  const [orders, setOrders] = useState<any[]>([])

  const fetchOrders = async () => {
    const token = localStorage.getItem('token')
    try {
      const res = await fetch('http://localhost:5000/api/orders', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Failed to fetch orders')
      const data = await res.json()
      setOrders(data)
    } catch (err: any) {
      toast.error(err.message)
    }
  }

  useEffect(() => {
    fetchOrders()
  }, [])

  const handleReorder = (order: any) => {
    localStorage.setItem('cart', JSON.stringify(order.items))
    toast.success('Items added to cart for reorder')
  }

  return (
    <div className="orders-page">
      <h2>Your Orders</h2>
      {orders.length === 0 ? (
        <p>No orders yet.</p>
      ) : (
        orders.map(o => (
          <div key={o._id} className="order-card">
            <p><strong>Total:</strong> ₹{o.total}</p>
            <p><strong>Payment:</strong> {o.paymentMethod}</p>
            <p><strong>Status:</strong> {o.status}</p>
            <button className="btn reorder-btn" onClick={() => handleReorder(o)}>
              Reorder
            </button>
            <div className="order-items">
              {o.items.map((i: any) => (
                <p key={i._id}>{i.name} x{i.quantity}</p>
              ))}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
