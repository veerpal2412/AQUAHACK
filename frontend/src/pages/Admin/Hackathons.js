// @ts-nocheck
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // ✅ navigation hook
import '../auth/styles/allHackathon.css';
import AdminLayout from './AdminLayout';

const AllHackathons = () => {
  const [hackathons, setHackathons] = useState([]);
  const navigate = useNavigate(); // ✅ used for redirection

  useEffect(() => {
    const fetchHackathons = async () => {
      try {
        const res = await axios.get('https://aquahack-backend.onrender.com/api/admin/all-hackathons', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`
          }
        });
        setHackathons(res.data);
      } catch (err) {
        console.error("❌ Failed to fetch hackathons:", err);
      }
    };

    fetchHackathons();
  }, []);

  return (
    <AdminLayout>
    <div className="all-hackathons-container">
      <h2>📋 All Created Hackathons</h2>
      <div className="hackathon-list">
        {hackathons.length === 0 ? (
          <p>No hackathons created yet.</p>
        ) : (
          hackathons.map((hackathon, index) => (
            <div className="hackathon-card" key={index}>
              <h3>{hackathon.name}</h3>
              <p><strong>Mode:</strong> {hackathon.mode}</p>
              <p><strong>Start:</strong> {new Date(hackathon.startDate).toLocaleString()}</p>
              <p><strong>End:</strong> {new Date(hackathon.endDate).toLocaleString()}</p>
              <p><strong>Team Size:</strong> {hackathon.teamSize}</p>
              <p><strong>Description:</strong> {hackathon.description}</p>
              <p><strong>Rules:</strong> {hackathon.rules}</p>

              {/* ✅ Show View Submissions button only for project-mode hackathons */}
              {hackathon.mode === 'project' && (
                <button
                  className="view-submissions-btn"
                  onClick={() => navigate(`/admin/project-submissions/${hackathon._id}`)}
                >
                  🔍 View Project Submissions
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
    </AdminLayout>
  );
};

export default AllHackathons;
