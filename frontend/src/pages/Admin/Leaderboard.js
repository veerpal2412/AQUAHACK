// @ts-nocheck
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import '../auth/styles/leaderboard.css'; // adjust path if needed
import AdminLayout from './AdminLayout';

const Leaderboard = () => {
  const { id } = useParams();
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
  const token = localStorage.getItem('token');
  console.log("🔐 Admin token:", token);

  if (!token) {
    setError("No token found.");
    setLoading(false);
    return;
  }

  axios.get(`https://aquahack-backend.onrender.com/api/admin/hackathons/${id}/leaderboard`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  })
    .then((res) => {
      setLeaderboard(res.data.leaderboard || []);
      setLoading(false);
    })
    .catch((err) => {
      console.error("❌ Leaderboard error:", err.response?.data || err.message);
      setError("Failed to load leaderboard.");
      setLoading(false);
    });
}, [id]);


  if (loading) return <p>Loading leaderboard...</p>;
  if (error) return <p>{error}</p>;

  return (
    <AdminLayout>
    <div className="leaderboard-container">
      <h2>🏆 Leaderboard</h2>
      {leaderboard.length === 0 ? (
        <p>No submissions yet.</p>
      ) : (
        <table className="leaderboard-table">
          <thead>
            <tr>
              <th>Rank</th>
              <th>Name</th>
              <th>Score</th>
              <th>Rating</th>
            </tr>
          </thead>
          <tbody>
            {leaderboard.map((user, index) => (
              <tr key={index}>
                <td>{user.rank}</td>
                <td>{user.name}</td>
                <td>{user.score}</td>
                <td>{user.rating} ⭐</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
    </AdminLayout>
  );
};

export default Leaderboard;
