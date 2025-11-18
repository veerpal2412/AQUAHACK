// @ts-nocheck
import React, { useEffect, useState } from 'react';
import AdminLayout from './AdminLayout';
import axios from 'axios';
import '../auth/styles/adminTeam.css'; // Custom styles

const AdminTeams = () => {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const res = await axios.get('https://aquahack-backend.onrender.com/api/admin/teams', {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        });
        if (Array.isArray(res.data)) {
          setTeams(res.data);
        } else {
          throw new Error('Invalid response format');
        }
      } catch (err) {
        console.error('Error fetching teams:', err);
        setError('Failed to load teams. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchTeams();
  }, []);

  return (
    <AdminLayout>
      <div className="teams-container">
        <h2 className="teams-title">All Created Teams</h2>

        {loading ? (
          <div className="loading-state">Loading teams...</div>
        ) : error ? (
          <div className="error-state">{error}</div>
        ) : teams.length === 0 ? (
          <div className="empty-state">No teams found.</div>
        ) : (
          <div className="teams-table-container">
            <table className="teams-table">
              <thead>
                <tr>
                  <th>Team Name</th>
                  <th>Description</th>
                  <th>Members</th>
                  <th>Created By</th>
                  <th>Created At</th>
                </tr>
              </thead>
              <tbody>
                {teams.map((team) => (
                  <tr key={team._id}>
                    <td>{team.teamName}</td>
                    <td>{team.description}</td>
                    <td>
                      <ul className="members-list">
                        {team.members?.map((member, idx) => (
                          <li key={idx}>{member}</li>
                        ))}
                      </ul>
                    </td>
                    <td>{team.createdBy?.email || 'N/A'}</td>
                    <td>{new Date(team.createdAt).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminTeams;
