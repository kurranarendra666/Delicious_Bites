import React, { useState, useEffect, ReactNode } from "react";
import axios from "axios";
import "../styles/Profile.css";
import { toast } from 'react-toastify'

interface Order {
  _id: string;
  items: any[];
  total: number;
  paymentMethod: string;
  status: string;
}

interface UserProfile {
  name: ReactNode;
  _id: string;
  username: string;
  email: string;
  profilePic?: string;
}

const Profile: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Fetch profile + orders
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token"); // ✅ send JWT token
        const res = await axios.get<{ user: UserProfile; orders: Order[] }>(
          "http://localhost:5000/api/profile",
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setProfile(res.data.user);
        setOrders(res.data.orders);
      } catch (err) {
        console.error("Error fetching profile:", err);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!profile) return;
    setProfile({ ...profile, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSave = async () => {
    if (!profile) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("name", profile.username);
      formData.append("email", profile.email);
      if (file) formData.append("profilePic", file);

      const token = localStorage.getItem("token");

      const res = await axios.put<UserProfile>(
        "http://localhost:5000/api/profile",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setProfile(res.data);
      setFile(null);
      setIsEditing(false);
    } catch (err) {
      console.error("Error updating profile:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleReorder = (order: Order) => {
    localStorage.setItem("cart", JSON.stringify(order.items || []));
   toast.success("Items added to cart for reorder!");
  };

  if (!profile) return <p>Loading...</p>;

  return (
    <div className="profile-container">
      <h2 className="profile-title">My Profile</h2>

      {!isEditing ? (
        <>
          <div className="profile-pic-section">
            <img
              src={
                profile.profilePic
                  ? `http://localhost:5000${profile.profilePic}`
                  : "/images/default-avatar.png"
              }
              alt="Profile"
              className="profile-pic"
            />
          </div>
          <p><strong>Username:</strong> {profile.name}</p>
          <p><strong>Email:</strong> {profile.email}</p>
          <button className="edit-btn" onClick={() => setIsEditing(true)}>
            Edit Profile
          </button>
        </>
      ) : (
        <div className="profile-form">
          <input
            type="text"
            name="username"
            value={profile.username || ""}
            onChange={handleChange}
            className="profile-input"
            placeholder="Username"
          />
          <input
            type="email"
            name="email"
            value={profile.email || ""}
            onChange={handleChange}
            className="profile-input"
            placeholder="Email"
          />
          <input type="file" accept="image/*" onChange={handleFileChange} />

          <div className="btn-group">
            <button onClick={handleSave} disabled={loading} className="save-btn">
              {loading ? "Saving..." : "Save Changes"}
            </button>
            <button onClick={() => setIsEditing(false)} className="cancel-btn">
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="profile-orders">
        <h3>Your Orders</h3>
        {orders.length === 0 ? (
          <p>No orders yet.</p>
        ) : (
          orders.map((o) => (
            <div key={o._id} className="order-card">
              <p>Total: ₹{o.total}</p>
              <p>Payment: {o.paymentMethod}</p>
              <p>Status: {o.status}</p>
              <button className="reorder-btn" onClick={() => handleReorder(o)}>
                Reorder
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Profile;
