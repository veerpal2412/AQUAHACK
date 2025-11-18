// src/pages/student/CreateTeam.jsx
//@ts-nocheck
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../auth/styles/team.css';

const CreateTeam = () => {
  const [formData, setFormData] = useState({
    teamName: '',
    description: '',
    hackathonId: '',
    members: [''],
  });

  const [hackathons, setHackathons] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
  const fetchHackathons = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get('https://aquahack-backend.onrender.com/api/student/hackathons', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setHackathons(res.data || []);
    } catch (err) {
      console.error('Error fetching hackathons:', err);
    }
  };
  fetchHackathons();
}, []);

  const handleChange = (e, index = null) => {
    const { name, value } = e.target;

    if (name === 'members' && index !== null) {
      const updatedMembers = [...formData.members];
      updatedMembers[index] = value;
      setFormData({ ...formData, members: updatedMembers });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const addMemberField = () => {
    setFormData({ ...formData, members: [...formData.members, ''] });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const token = localStorage.getItem('token');
      const res = await axios.post(
       'https://aquahack-backend.onrender.com/api/student/create-team',
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setMessage(res.data.message);
      setFormData({
        teamName: '',
        description: '',
        hackathonId: '',
        members: [''],
      });
    } catch (error) {
      setMessage(error.response?.data?.message || 'Team creation failed');
    }
  };

  return (
    <div className="team-form-container">
      <h2>Create a New Team</h2>
      {message && <p className="message">{message}</p>}
      <form onSubmit={handleSubmit} className="team-form">
        <label>Team Name</label>
        <input
          type="text"
          name="teamName"
          value={formData.teamName}
          onChange={handleChange}
          placeholder="Enter team name"
          required
        />

        <label>Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Short description (optional)"
        />

        <label>Select Hackathon</label>
        <select
          name="hackathonId"
          value={formData.hackathonId}
          onChange={handleChange}
          required
        >
          <option value="">-- Select a Hackathon --</option>
          {hackathons.map((hackathon) => (
            <option key={hackathon._id} value={hackathon._id}>
              {hackathon.name}
            </option>
          ))}
        </select>

        <label>Team Members (Emails)</label>
        {formData.members.map((member, index) => (
          <input
            key={index}
            type="email"
            name="members"
            value={member}
            onChange={(e) => handleChange(e, index)}
            placeholder={`Member ${index + 1} Email`}
            required
          />
        ))}
        <button type="button" onClick={addMemberField} className="add-btn">
          + Add Member
        </button>

        <button type="submit" className="submit-btn">Create Team</button>
      </form>
    </div>
  );
};

export default CreateTeam;
