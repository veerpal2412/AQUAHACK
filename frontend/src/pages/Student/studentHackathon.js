//@ts-nocheck
import React, { useEffect, useState, useCallback } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import '../auth/styles/studentHackathon.css';
import StudentLayout from './StudentLayout';
import { motion, AnimatePresence } from 'framer-motion';

const StudentHackathons = () => {
  const [quizHackathons, setQuizHackathons] = useState([]);
  const [projectHackathons, setProjectHackathons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all'); // all, quiz, project

  const fetchHackathons = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await axios.get('https://your-backend.onrender.com/api/student/hackathons', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      
      const all = res.data || [];
      setQuizHackathons(all.filter(h => h.mode === 'quiz'));
      setProjectHackathons(all.filter(h => h.mode === 'project'));
    } catch (err) {
      console.error("❌ Failed to load hackathons:", err);
      setError("Failed to load hackathons. Please try again later.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHackathons();
  }, [fetchHackathons]);

  const filterHackathons = (hackathons, type) => {
    return hackathons.filter(hack => {
      const matchesSearch = hack.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                           hack.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesFilter = filter === 'all' || 
                          (filter === 'quiz' && type === 'quiz') || 
                          (filter === 'project' && type === 'project');
      return matchesSearch && matchesFilter;
    });
  };

  const getHackathonStatus = (hack) => {
    const now = new Date();
    const start = new Date(hack.startDate);
    const end = new Date(hack.endDate);
    
    if (now < start) return { status: 'upcoming', text: 'Upcoming', color: '#f59e0b' };
    if (now <= end) return { status: 'ongoing', text: 'Live Now', color: '#10b981' };
    return { status: 'ended', text: 'Ended', color: '#ef4444' };
  };

  const renderHackathonCards = (hackathons, type) => {
    const filteredHacks = filterHackathons(hackathons, type);
    
    if (loading) {
      return Array(3).fill(0).map((_, i) => (
        <motion.div
          key={`skeleton-${i}`}
          className="hack-card skeleton-card"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.1 }}
        />
      ));
    }

    if (error) {
      return (
        <div className="empty-state error-state">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="#ef4444">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <p>{error}</p>
          <button className="retry-btn" onClick={fetchHackathons}>
            Retry
          </button>
        </div>
      );
    }

    if (filteredHacks.length === 0) {
      return (
        <div className="empty-state">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <p>No {type} hackathons available</p>
          {searchTerm && (
            <button className="clear-search" onClick={() => setSearchTerm('')}>
              Clear search
            </button>
          )}
        </div>
      );
    }

    return (
      <AnimatePresence>
        {filteredHacks.map((hack) => {
          const status = getHackathonStatus(hack);
          return (
            <motion.div
              key={hack._id}
              className="hack-card"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.3 }}
              whileHover={{ y: -5 }}
            >
              <div className="status-badge" style={{ backgroundColor: status.color }}>
                {status.text}
              </div>
              <div className="hack-card-content">
                <h3>{hack.name}</h3>
                <div className="hack-meta">
                  <div className="meta-item">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{new Date(hack.startDate).toLocaleDateString()} - {new Date(hack.endDate).toLocaleDateString()}</span>
                  </div>
                  {hack.prize && (
                    <div className="meta-item">
                      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span>{hack.prize}</span>
                    </div>
                  )}
                </div>
                <p>{hack.description}</p>
                <div className="hack-card-actions">
                  <div className="button-container">
                    <Link to={
                      type === 'quiz' 
                        ? `/student/attempt/${hack._id}`
                        : `/student/submit-project/${hack._id}`
                    }>
                      <button 
                        className={`btn-${type === 'quiz' ? 'quiz' : 'project'}`}
                        disabled={status.status === 'ended'}
                      >
                        {status.status === 'ended' 
                          ? 'Event Ended' 
                          : type === 'quiz' 
                            ? 'Attempt Quiz' 
                            : 'Submit Project'}
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    );
  };

  return (
    <StudentLayout>
      <div className="student-hackathons">
        <div className="hackathon-header">
          <div className="header-content">
            <h1>Hackathons</h1>
            <p>Participate in exciting challenges and showcase your skills</p>
          </div>
          
          <div className="controls">
            <div className="search-bar">
              <input
                type="text"
                placeholder="Search hackathons..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            
            <div className="filter-tabs">
              <button 
                className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All Hackathons
              </button>
              <button 
                className={`filter-btn ${filter === 'quiz' ? 'active' : ''}`}
                onClick={() => setFilter('quiz')}
              >
                Quiz
              </button>
              <button 
                className={`filter-btn ${filter === 'project' ? 'active' : ''}`}
                onClick={() => setFilter('project')}
              >
                Projects
              </button>
            </div>
          </div>
        </div>

        {/* ================= Quiz Hackathons ================= */}
        {(filter === 'all' || filter === 'quiz') && (
          <>
            <h2>🧠 Quiz Hackathons</h2>
            <div className="hackathon-grid">
              {renderHackathonCards(quizHackathons, 'quiz')}
            </div>
          </>
        )}

        {/* ================= Project Hackathons ================= */}
        {(filter === 'all' || filter === 'project') && (
          <>
            <h2 className="mt-10">🚀 Project Hackathons</h2>
            <div className="hackathon-grid">
              {renderHackathonCards(projectHackathons, 'project')}
            </div>
          </>
        )}
      </div>
    </StudentLayout>
  );
};

export default StudentHackathons;