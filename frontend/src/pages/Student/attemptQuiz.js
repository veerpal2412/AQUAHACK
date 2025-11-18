// @ts-nocheck
// @ts-nocheck
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import '../auth/styles/attemptQuiz.css';

const AttemptQuiz = () => {
  const { id } = useParams();
  const [questions, setQuestions] = useState([]);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(null);
  const [rating, setRating] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    axios
      .get(`https://aquahack-backend.onrender.com/api/student/hackathons/${id}/quiz`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      })
      .then(res => {
        setQuestions(res.data.quizQuestions || []);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("❌ Error details:", err.response?.data || err.message);
        setError("Failed to load quiz. Check console for details.");
        setIsLoading(false);
      });
  }, [id]);

  const handleOptionChange = (questionIndex, optionIndex) => {
    setSelectedAnswers({ ...selectedAnswers, [questionIndex]: optionIndex });
  };

  const handleSubmit = async () => {
  const answersArray = questions.map((_, index) => selectedAnswers[index]);

  console.log("📤 Submitting quiz with payload:", answersArray);
  console.log("🔐 Token:", localStorage.getItem('token'));

  try {
    const res = await axios.post(
      `https://aquahack-backend.onrender.com/api/student/hackathons/${id}/submit-quiz`
,
      { answers: answersArray },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      }
    );

    console.log("✅ Quiz submitted successfully:", res.data);
    setScore(res.data.score);
    setRating(res.data.rating);
    setSubmitted(true);
  } catch (err) {
    console.error("❌ Submission error:", {
      message: err.message,
      status: err.response?.status,
      data: err.response?.data,
      headers: err.response?.headers
    });

    // Show meaningful error to user
    if (err.response?.status === 400 && err.response?.data?.message === "You have already submitted this quiz.") {
      setError("You have already submitted this quiz.");
    } else if (err.response?.status === 401) {
      setError("Unauthorized. Please login again.");
    } else {
      setError("Failed to submit quiz. Try again later.");
    }
  }
};

  if (isLoading) {
    return (
      <div className="quiz-loading">
        <div className="spinner"></div>
        <p>Loading quiz questions...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="quiz-error">
        <p className="error-message">❌ {error}</p>
      </div>
    );
  }

  return (
    <div className="attempt-quiz-container">
      <div className="quiz-header">
        <h2>📝 Quiz</h2>
        <p className="quiz-instructions">
          Read each question carefully and select the best answer. You can only select one answer per question.
        </p>
      </div>

      {questions.length === 0 ? (
        <p className="no-questions">No questions available for this quiz.</p>
      ) : (
        <form className="quiz-form">
          {questions.map((q, index) => (
            <div key={index} className={`quiz-question-card ${submitted ? 'submitted' : ''}`}>
              <div className="question-header">
                <span className="question-number">Question {index + 1}</span>
                <span className="question-text">{q.question}</span>
              </div>
              <div className="options-container">
                {(q.options || []).map((option, i) => (
                  <label key={i} className="quiz-option">
                    <input
                      type="radio"
                      name={`question-${index}`}
                      value={i}
                      checked={selectedAnswers[index] === i}
                      onChange={() => handleOptionChange(index, i)}
                      disabled={submitted}
                      className="option-input"
                    />
                    <span className="option-text">{option}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}

          {!submitted ? (
            <div className="submit-section">
              <button
                type="button"
                className="submit-btn"
                onClick={handleSubmit}
                disabled={Object.keys(selectedAnswers).length !== questions.length}
              >
                Submit Quiz
              </button>
              <p className="questions-completed">
                {Object.keys(selectedAnswers).length}/{questions.length} questions answered
              </p>
            </div>
          ) : (
            <div className="submission-feedback">
              <div className="confirmation-icon">✓</div>
              <h3>Thank you for completing the quiz!</h3>
              <p>🎯 You scored {score} out of {questions.length}</p>
              <p>⭐ Your rating: {rating} / 5</p>
            </div>
          )}
        </form>
      )}
    </div>
  );
};

export default AttemptQuiz;
