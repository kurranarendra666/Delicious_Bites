import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import '../styles/checkout.css'

export default function Checkout() {
  const [paymentMethod, setPaymentMethod] = useState('COD')
  const [showModal, setShowModal] = useState(false)
  const [cardNumber, setCardNumber] = useState('')
  const [cardExpiry, setCardExpiry] = useState('')
  const [cardCVC, setCardCVC] = useState('')
  const [upiId, setUpiId] = useState('')
  const nav = useNavigate()

  const handlePayment = async () => {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]')
    if (!cart.length) {
      toast.warning('Cart is empty')
      return
    }

    // Validate non-COD inputs
    if ((paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card') && (!cardNumber || !cardExpiry || !cardCVC)) {
      toast.error('Please fill card details')
      return
    }
    if (paymentMethod === 'UPI' && !upiId) {
      toast.error('Please enter UPI ID')
      return
    }

    try {
      const total = cart.reduce((acc: number, item: any) => acc + item.price, 0)
      const token = localStorage.getItem('token')

      const res = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          items: cart,
          total,
          paymentMethod,
          paymentDetails: paymentMethod === 'UPI' ? { upiId } : { cardNumber, cardExpiry, cardCVC }
        })
      })

      const data = await res.json()
      if (res.ok) {
        toast.success('Order placed successfully!')
        localStorage.removeItem('cart')
        nav('/orders')
      } else {
        toast.error(data.message || 'Payment failed')
      }
    } catch (err) {
      toast.error('Payment failed')
    } finally {
      setShowModal(false)
    }
  }

  const cartTotal = JSON.parse(localStorage.getItem('cart') || '[]').reduce(
    (acc: number, item: any) => acc + item.price,
    0
  )

  return (
    <div className="checkout-page">
      <h2>Select Payment Method</h2>

      <div className="payment-options">
        {['COD', 'Credit Card', 'Debit Card', 'UPI'].map(method => (
          <label key={method}>
            <input
              type="radio"
              name="payment"
              value={method}
              checked={paymentMethod === method}
              onChange={() => setPaymentMethod(method)}
            />
            {method}
          </label>
        ))}
      </div>

      {/* Pay button */}
      <button className="btn" onClick={() => setShowModal(paymentMethod !== 'COD')}>
        {paymentMethod === 'COD' ? `Pay ₹${cartTotal}` : 'Enter Payment Details'}
      </button>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Enter {paymentMethod} Details</h3>

            {(paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card') && (
              <div className="card-details">
                <input
                  type="text"
                  placeholder="Card Number"
                  value={cardNumber}
                  onChange={e => setCardNumber(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Expiry MM/YY"
                  value={cardExpiry}
                  onChange={e => setCardExpiry(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="CVC"
                  value={cardCVC}
                  onChange={e => setCardCVC(e.target.value)}
                />
              </div>
            )}

            {paymentMethod === 'UPI' && (
              <div className="upi-details">
                <input
                  type="text"
                  placeholder="UPI ID"
                  value={upiId}
                  onChange={e => setUpiId(e.target.value)}
                />
              </div>
            )}

            <div className="modal-actions">
              <button className="btn" onClick={handlePayment}>Pay ₹{cartTotal}</button>
              <button className="btn cancel-btn" onClick={() => setShowModal(false)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
