// pages/admin/ProjectSubmissions.js
//@ts-nocheck
// pages/Admin/ProjectSubmissions.js

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import '../auth/styles/projectSubmissions.css';
const ProjectSubmissions = () => {
  const [hackathons, setHackathons] = useState([]);
  const [selectedHackathonId, setSelectedHackathonId] = useState(null);
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    fetchProjectHackathons();
  }, []);

  const fetchProjectHackathons = async () => {
    try {
  const res = await axios.get('https://aquahack-backend.onrender.com/api/admin/all-hackathons', {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      const projectsOnly = res.data.filter(h => h.mode === 'project');
      setHackathons(projectsOnly);
    } catch (error) {
      console.error('❌ Error fetching hackathons', error);
    }
  };

  const fetchSubmissions = async (hackathonId) => {
    try {
      setSelectedHackathonId(hackathonId);
      const res = await axios.get(`https://aquahack-backend.onrender.com/api/admin/hackathons/${hackathonId}/submissions`
, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      setSubmissions(res.data.submissions || []);
    } catch (error) {
      console.error('❌ Error fetching submissions', error);
    }
  };

  const rateSubmission = async (submissionId, rating) => {
    try {
      await axios.put(`https://aquahack-backend.onrender.com/api/admin/submissions/${submissionId}/rate`
, { rating }, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      alert('✅ Rated successfully!');
      fetchSubmissions(selectedHackathonId); // Refresh
    } catch (error) {
      console.error('❌ Error submitting rating', error);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Project Hackathons</h2>
      <ul className="mb-4">
        {hackathons.map(hack => (
          <li key={hack._id} className="mb-2">
            <button
              className="text-blue-600 underline"
              onClick={() => fetchSubmissions(hack._id)}
            >
              {hack.name}
            </button>
          </li>
        ))}
      </ul>

      {submissions.length > 0 && (
        <div className="mt-6">
          <h3 className="text-xl font-semibold mb-3">Submissions</h3>
          {submissions.map(sub => (
            <div key={sub._id} className="border rounded p-4 mb-4 bg-gray-50 shadow-sm">
              <p><strong>Student:</strong> {sub.userId?.name} ({sub.userId?.email})</p>
              <p>
                <strong>GitHub Link:</strong>{' '}
                <a href={sub.githubLink} className="text-blue-500 underline" target="_blank" rel="noreferrer">
                  {sub.githubLink}
                </a>
              </p>
              <p><strong>Description:</strong> {sub.description}</p>
              <p><strong>Submitted At:</strong> {new Date(sub.createdAt).toLocaleString()}</p>
              <p><strong>Rating:</strong> ⭐ {sub.rating || 'Not Rated'}</p>

              <div className="mt-2">
                <select
                  className="border rounded px-2 py-1"
                  defaultValue=""
                  onChange={e => rateSubmission(sub._id, e.target.value)}
                >
                  <option disabled value="">Rate Project</option>
                  {[1, 2, 3, 4, 5].map(val => (
                    <option key={val} value={val}>{val} ⭐</option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectSubmissions;
