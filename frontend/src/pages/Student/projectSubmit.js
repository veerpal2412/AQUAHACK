// pages/Student/SubmitProject.js
//@ts-nocheck
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import '../auth/styles/submitProject.css'; // ✅ Import the custom CSS file

const SubmitProject = () => {
  const { id } = useParams(); // Hackathon ID from URL
  const navigate = useNavigate();

  const [hackathon, setHackathon] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [githubLink, setGithubLink] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [teamInfo, setTeamInfo] = useState(null);

const fetchTeamInfo = async () => {
  try {
    const res = await axios.get(`https://aquahack-backend.onrender.com/api/student/my-team/${id}`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('token')}` }
    });
    if (res.data.team) {
      setTeamInfo(res.data.team); // e.g., { _id, name, members }
    }
  } catch (err) {
    console.log("Not part of any team for this hackathon (or no team feature).");
  }
};

  useEffect(() => {
    fetchHackathonDetails();
      fetchTeamInfo();
  }, []);

  const fetchHackathonDetails = async () => {
    try {
      console.log("📡 Fetching all hackathons for student...");
      const res = await axios.get(`https://aquahack-backend.onrender.com/api/student/hackathons`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });

      console.log("🧠 All hackathons:", res.data);
      const projectHack = res.data.find(h => String(h._id) === String(id) && h.mode === 'project');

      if (projectHack) {
        setHackathon(projectHack);
        console.log("✅ Found project-mode hackathon:", projectHack);
      } else {
        console.warn("⚠️ No matching project-mode hackathon found for ID:", id);
        setError('Project hackathon not found.');
      }
    } catch (err) {
      console.error('❌ Error loading hackathon list:', err);
      setError('Failed to load hackathon details');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!title || !description || !githubLink) {
      setError('All fields are required');
      return;
    }

    try {
 const res = await axios.post(`https://aquahack-backend.onrender.com/api/student/hackathons/${id}/submit-project`
, {
  title,
  description,
  githubLink
}, {
  headers: {
    Authorization: `Bearer ${localStorage.getItem('token')}`
  }
});

setSuccess(res.data.message); // shows "✅ Project submitted successfully."

      setTimeout(() => navigate('/student/profile'), 1500); // redirect to profile
    } catch (err) {
      console.error("❌ Submission failed", err);
      setError(err.response?.data?.message || 'Submission error');
    }
  };

  return (
    <div className="submit-container">
      <h2>Submit Project</h2>

      {error && <p className="error-message">{error}</p>}
      {success && <p className="success-message">{success}</p>}
      {!hackathon && !error && <p className="loading">⏳ Loading hackathon...</p>}

      {hackathon && (
        <form onSubmit={handleSubmit}>
          <p className="mb-4"><strong>Hackathon:</strong> {hackathon.name}</p>
          {teamInfo && (
  <div className="mb-4">
    <p><strong>Team:</strong> {teamInfo.name}</p>
    <p><strong>Members:</strong> {teamInfo.members.map(m => m.name).join(', ')}</p>
  </div>
)}


          <label>Project Title</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />

          <label>Description</label>
          <textarea
            rows="4"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          ></textarea>

          <label>GitHub Link</label>
          <input
            type="url"
            value={githubLink}
            onChange={(e) => setGithubLink(e.target.value)}
            required
          />

          <button type="submit">Submit Project</button>
        </form>
      )}
    </div>
  );
};

export default SubmitProject;
