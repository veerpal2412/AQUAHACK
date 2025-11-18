// @ts-nocheck
import React, { useEffect, useState } from 'react';
import '../auth/styles/admin.css';
import { FiUsers } from 'react-icons/fi';
import { FaClock, FaTrophy, FaRocket } from 'react-icons/fa';
import axios from 'axios';
import AdminLayout from './AdminLayout';

function Dashboard() {
  const [hackathons, setHackathons] = useState([]);

  useEffect(() => {
    console.log("⏳ Fetching admin hackathons...");

    const fetchHackathons = async () => {
      try {
        const res = await axios.get('https://aquahack-backend.onrender.com/api/admin/hackathons', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });
        console.log("✅ Admin Hackathons:", res.data);
        setHackathons(res.data);
      } catch (err) {
        console.error("❌ Admin hackathon fetch failed:", err.response?.data || err.message);
      }
    };

    fetchHackathons();
  }, []);

  return (
    <AdminLayout>
      <div className="main-content">
        <h1>Welcome to the Admin Dashboard</h1>
        <div className="cards">
          <div className="card">
            <div className="card-icon"><FiUsers /></div>
            <h2>Users</h2>
            <p>Coming Soon</p> {/* You can add dynamic user count later */}
          </div>

          <div className="card">
            <div className="card-icon"><FaRocket /></div>
            <h2>Ongoing Hackathons</h2>
            <p>{hackathons.length}</p>
          </div>

          <div className="card">
            <div className="card-icon"><FaTrophy /></div>
            <h2>Leaderboard</h2>
            <p>Coming Soon</p>
          </div>

          <div className="card">
            <div className="card-icon"><FaClock /></div>
            <h2>Recent Hackathons</h2>
            <p>{hackathons.slice(-3).length}</p>
          </div>
        </div>

        <div className="dashboard-footer-my-image">
          <img src="/hackimg.png" alt="AquaHack Banner" />
        </div>
      </div>
    </AdminLayout>
  );
}

export default Dashboard;
