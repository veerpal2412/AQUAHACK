// @ts-nocheck
import React, { useState } from 'react';
import axios from 'axios';
import '../auth/styles/createHackathons.css';
import AdminLayout from './AdminLayout';

 
const CreateHackathon = () => {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    rules: '',
    mode: 'quiz',
    startDate: '',
    endDate: '',
    teamSize: 1,
    quizQuestions: [{ question: '', options: ['', '', '', ''], correctAnswer: 0 }],
    projectInstructions: ''
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccessPopup, setShowSuccessPopup] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleQuestionChange = (qIndex, value) => {
    const updatedQuestions = [...formData.quizQuestions];
    updatedQuestions[qIndex].question = value;
    setFormData(prev => ({ ...prev, quizQuestions: updatedQuestions }));
  };

  const handleOptionChange = (qIndex, optIndex, value) => {
    const updatedQuestions = [...formData.quizQuestions];
    updatedQuestions[qIndex].options[optIndex] = value;
    setFormData(prev => ({ ...prev, quizQuestions: updatedQuestions }));
  };

  const handleCorrectAnswerChange = (qIndex, optIndex) => {
    const updatedQuestions = [...formData.quizQuestions];
    updatedQuestions[qIndex].correctAnswer = optIndex;
    setFormData(prev => ({ ...prev, quizQuestions: updatedQuestions }));
  };

  const addQuestion = () => {
    setFormData(prev => ({
      ...prev,
      quizQuestions: [
        ...prev.quizQuestions,
        { question: '', options: ['', '', '', ''], correctAnswer: 0 }
      ]
    }));
  };

  const removeQuestion = (index) => {
    const updatedQuestions = formData.quizQuestions.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, quizQuestions: updatedQuestions }));
  };

  const addOption = (qIndex) => {
    const updatedQuestions = [...formData.quizQuestions];
    updatedQuestions[qIndex].options.push('');
    setFormData(prev => ({ ...prev, quizQuestions: updatedQuestions }));
  };

  const removeOption = (qIndex, optIndex) => {
    const updatedQuestions = [...formData.quizQuestions];
    updatedQuestions[qIndex].options = updatedQuestions[qIndex].options.filter(
      (_, i) => i !== optIndex
    );
    if (updatedQuestions[qIndex].correctAnswer >= optIndex) {
      updatedQuestions[qIndex].correctAnswer = Math.max(
        0,
        updatedQuestions[qIndex].correctAnswer - 1
      );
    }
    setFormData(prev => ({ ...prev, quizQuestions: updatedQuestions }));
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.startDate) newErrors.startDate = 'Start date is required';
    if (!formData.endDate) newErrors.endDate = 'End date is required';
    if (new Date(formData.endDate) <= new Date(formData.startDate)) {
      newErrors.endDate = 'End date must be after start date';
    }
    if (formData.teamSize < 1) newErrors.teamSize = 'Team size must be at least 1';
    
    if (formData.mode === 'quiz') {
      formData.quizQuestions.forEach((q, qIndex) => {
        if (!q.question.trim()) {
          newErrors[`question-${qIndex}`] = 'Question text is required';
        }
        q.options.forEach((opt, optIndex) => {
          if (!opt.trim()) {
            newErrors[`option-${qIndex}-${optIndex}`] = 'Option cannot be empty';
          }
        });
      });
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setIsSubmitting(true);
    try {
      const response = await axios.post(
        'https://aquahack-backend.onrender.com/api/admin/create-hackathon',
        formData,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`
          }
        }
      );
      
      console.log("✅ Hackathon created:", response.data);
      setShowSuccessPopup(true);
      
      // Reset form
      setFormData({
        name: '',
        description: '',
        rules: '',
        mode: 'quiz',
        startDate: '',
        endDate: '',
        teamSize: 1,
        quizQuestions: [{ question: '', options: ['', '', '', ''], correctAnswer: 0 }],
        projectInstructions: ''
      });
      
    } catch (error) {
      console.error("❌ Error:", error.response?.data || error.message);
      setErrors({
        submit: error.response?.data?.message || 'Failed to create hackathon. Please try again.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeSuccessPopup = () => {
    setShowSuccessPopup(false);
  };

  return (
    <AdminLayout>
    <div className="create-hackathon-container">
      <h2>Create New Hackathon</h2>
      
      {errors.submit && (
        <div className="error-message">
          {errors.submit}
        </div>
      )}

      <form onSubmit={handleSubmit} className="hackathon-form">
        <div className="form-group">
          <label>Hackathon Name*</label>
          <input
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter hackathon name"
            className={errors.name ? 'error' : ''}
          />
          {errors.name && <span className="error-text">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Describe the hackathon"
            rows="3"
          />
        </div>

        <div className="form-group">
          <label>Rules</label>
          <textarea
            name="rules"
            value={formData.rules}
            onChange={handleChange}
            placeholder="Enter competition rules"
            rows="3"
          />
        </div>

        <div className="form-group">
          <label>Hackathon Type*</label>
          <select
            name="mode"
            value={formData.mode}
            onChange={handleChange}
          >
            <option value="quiz">Quiz Competition</option>
            <option value="project">Project Submission</option>
          </select>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Start Date & Time*</label>
            <input
              type="datetime-local"
              name="startDate"
              value={formData.startDate}
              onChange={handleChange}
              className={errors.startDate ? 'error' : ''}
            />
            {errors.startDate && <span className="error-text">{errors.startDate}</span>}
          </div>

          <div className="form-group">
            <label>End Date & Time*</label>
            <input
              type="datetime-local"
              name="endDate"
              value={formData.endDate}
              onChange={handleChange}
              className={errors.endDate ? 'error' : ''}
            />
            {errors.endDate && <span className="error-text">{errors.endDate}</span>}
          </div>
        </div>

        <div className="form-group">
          <label>Team Size*</label>
          <input
            name="teamSize"
            type="number"
            min="1"
            max="10"
            value={formData.teamSize}
            onChange={handleChange}
            className={errors.teamSize ? 'error' : ''}
          />
          {errors.teamSize && <span className="error-text">{errors.teamSize}</span>}
        </div>

        {formData.mode === 'quiz' && (
          <div className="quiz-section">
            <h3>Quiz Questions</h3>
            {formData.quizQuestions.map((question, qIndex) => (
              <div key={`question-${qIndex}`} className="question-card">
                <div className="question-header">
                  <h4>Question {qIndex + 1}</h4>
                  {formData.quizQuestions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeQuestion(qIndex)}
                      className="remove-btn"
                    >
                      Remove
                    </button>
                  )}
                </div>
                
                <div className="form-group">
                  <label>Question Text*</label>
                  <input
                    value={question.question}
                    onChange={(e) => handleQuestionChange(qIndex, e.target.value)}
                    placeholder="Enter question text"
                    className={errors[`question-${qIndex}`] ? 'error' : ''}
                  />
                  {errors[`question-${qIndex}`] && (
                    <span className="error-text">{errors[`question-${qIndex}`]}</span>
                  )}
                </div>
                
                <div className="options-section">
                  <label>Options*</label>
                  {question.options.map((option, optIndex) => (
                    <div key={`option-${qIndex}-${optIndex}`} className="option-row">
                      <input
                        type="radio"
                        name={`correctAnswer-${qIndex}`}
                        checked={question.correctAnswer === optIndex}
                        onChange={() => handleCorrectAnswerChange(qIndex, optIndex)}
                      />
                      <input
                        type="text"
                        value={option}
                        onChange={(e) => handleOptionChange(qIndex, optIndex, e.target.value)}
                        placeholder={`Option ${optIndex + 1}`}
                        className={errors[`option-${qIndex}-${optIndex}`] ? 'error' : ''}
                      />
                      {question.options.length > 2 && (
                        <button
                          type="button"
                          onClick={() => removeOption(qIndex, optIndex)}
                          className="remove-btn small"
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => addOption(qIndex)}
                    className="add-btn"
                    disabled={question.options.length >= 6}
                  >
                    + Add Option
                  </button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={addQuestion}
              className="add-btn"
            >
              + Add Question
            </button>
          </div>
        )}

        {formData.mode === 'project' && (
          <div className="form-group">
            <label>Project Instructions</label>
            <textarea
              name="projectInstructions"
              value={formData.projectInstructions}
              onChange={handleChange}
              placeholder="Provide instructions for the project"
              rows="5"
            />
          </div>
        )}

        <button
          type="submit"
          className="submit-btn"
          disabled={isSubmitting}
        >
          {isSubmitting ? 'Creating...' : 'Create Hackathon'}
        </button>
      </form>

      {/* Success Popup Modal */}
      {showSuccessPopup && (
        <div className="modal-overlay" onClick={closeSuccessPopup}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Success!</h3>
              <button onClick={closeSuccessPopup} className="modal-close-btn">
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="success-icon">
                <svg viewBox="0 0 24 24">
                  <path fill="currentColor" d="M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z" />
                </svg>
              </div>
              <p>Your hackathon has been created successfully!</p>
            </div>
            <div className="modal-footer">
              <button onClick={closeSuccessPopup} className="modal-confirm-btn">
                Okay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </AdminLayout>
  );
};

export default CreateHackathon;