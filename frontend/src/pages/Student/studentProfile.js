// pages/student/StudentProfile.js
//@ts-nocheck
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../auth/styles/studentProfile.css';

import StudentLayout from './StudentLayout';

const StudentProfile = () => {
  const [profile, setProfile] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get('https://hack-backend-veer.onrender.com/api/student/profile', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        setProfile(res.data.student);
        setHistory(res.data.history);
      } catch (error) {
        console.error('❌ Error fetching profile:', error);
      }
    };
    fetchProfile();
  }, []);

  if (!profile) return <p>Loading...</p>;

  return (
    <StudentLayout>
    <div className="profile-container">
      <div className="profile-card">
        <h2>👤 Student Profile</h2>
        <p><strong>Name:</strong> {profile.name}</p>
        <p><strong>Email:</strong> {profile.email}</p>
        <p><strong>Stars:</strong> ⭐ {profile.stars}</p>
      </div>

      <div className="history-section">
        <h2>📊 Quiz Hackathon History</h2>
        {history.filter(h => h.mode === 'quiz').length === 0 ? (
          <p>No quiz hackathon participation yet.</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Hackathon</th>
                <th>Score</th>
                <th>Rating</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {history.filter(h => h.mode === 'quiz').map((item, index) => (
                <tr key={index}>
                  <td>{item.hackathonName}</td>
                  <td>{item.score}</td>
                  <td>⭐ {item.rating}</td>
                  <td>{new Date(item.submittedAt).toLocaleDateString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="project-submission-section">
        <h2>💻 Project Submissions</h2>
        {history.filter(h => h.mode === 'project').length === 0 ? (
          <p>No project submissions yet.</p>
        ) : (
          history.filter(h => h.mode === 'project').map((item, idx) => (
            <div key={idx} className="project-card">
              <p><strong>Hackathon:</strong> {item.hackathonName}</p>
              <p><strong>Title:</strong> {item.projectTitle}</p>
              <p><strong>Description:</strong> {item.description}</p>
              <p>
                <strong>GitHub:</strong>{' '}
                <a href={item.githubLink} target="_blank" rel="noopener noreferrer" className="link">
                  {item.githubLink}
                </a>
              </p>
              <p><strong>Rating:</strong> ⭐ {item.rating || 'Not Rated'}</p>
              <p><strong>Submitted:</strong> {new Date(item.submittedAt).toLocaleDateString()}</p>
            </div>
          ))
        )}
      </div>
    </div>
    </StudentLayout>
  );
};

export default StudentProfile;
