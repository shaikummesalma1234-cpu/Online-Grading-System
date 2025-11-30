import React, { useState, useEffect } from "react";
import "./StudentDashboard.css";
import "../App.css";
import studentBg from "../assets/student.jpg";
import { useNavigate } from "react-router-dom";

const QuizAttemptModal = ({ quiz, onClose, onSubmit }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(60 * 60); 

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const currentQuestion = quiz.questions[currentQuestionIndex];

  const handleAnswerChange = (value) => {
    setAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: value
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  };

  const handleSubmit = () => {
    let score = 0;
    quiz.questions.forEach(question => {
      const userAnswer = answers[question.id];
      if (userAnswer && userAnswer.toLowerCase() === question.correctAnswer.toLowerCase()) {
        score += question.points;
      }
    });

    onSubmit(score, answers);
    onClose();
  };

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="quiz-modal">
      <div className="quiz-modal-content">
        <div className="quiz-header">
          <h2>{quiz.title}</h2>
          <div className="quiz-timer">
            ⏰ Time Left: {formatTime(timeLeft)}
          </div>
          <button className="close-btn" onClick={onClose}>✕</button>
        </div>

        <div className="quiz-progress">
          Question {currentQuestionIndex + 1} of {quiz.questions.length}
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="question-container">
          <h3>Q{currentQuestionIndex + 1}: {currentQuestion.question}</h3>
          <p><small>Points: {currentQuestion.points}</small></p>

          <div className="options-container">
            {currentQuestion.type === "multiple-choice" && (
              currentQuestion.options.map((option, index) => (
                <label key={index} className="option-label">
                  <input
                    type="radio"
                    name={`question-${currentQuestion.id}`}
                    value={option}
                    checked={answers[currentQuestion.id] === option}
                    onChange={() => handleAnswerChange(option)}
                  />
                  <span className="option-text">{option}</span>
                </label>
              ))
            )}

            {currentQuestion.type === "true-false" && (
              <>
                <label className="option-label">
                  <input
                    type="radio"
                    name={`question-${currentQuestion.id}`}
                    value="true"
                    checked={answers[currentQuestion.id] === "true"}
                    onChange={() => handleAnswerChange("true")}
                  />
                  <span className="option-text">True</span>
                </label>
                <label className="option-label">
                  <input
                    type="radio"
                    name={`question-${currentQuestion.id}`}
                    value="false"
                    checked={answers[currentQuestion.id] === "false"}
                    onChange={() => handleAnswerChange("false")}
                  />
                  <span className="option-text">False</span>
                </label>
              </>
            )}

            {currentQuestion.type === "short-answer" && (
              <textarea
                value={answers[currentQuestion.id] || ""}
                onChange={(e) => handleAnswerChange(e.target.value)}
                placeholder="Type your answer here..."
                rows="3"
                className="short-answer-input"
              />
            )}
          </div>
        </div>

        <div className="quiz-navigation">
          <button 
            onClick={handlePrevious}
            disabled={currentQuestionIndex === 0}
            className="nav-btn prev-btn"
          >
            ← Previous
          </button>
          
          <div className="question-numbers">
            {quiz.questions.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentQuestionIndex(index)}
                className={`question-number ${currentQuestionIndex === index ? 'active' : ''} ${answers[quiz.questions[index].id] ? 'answered' : ''}`}
              >
                {index + 1}
              </button>
            ))}
          </div>

          {currentQuestionIndex === quiz.questions.length - 1 ? (
            <button onClick={handleSubmit} className="nav-btn submit-btn">
              Submit Quiz
            </button>
          ) : (
            <button onClick={handleNext} className="nav-btn next-btn">
              Next →
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default function StudentDashboard() {
  const [collapsed, setCollapsed] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  
  // Available assignments (from mentor)
  const [availableAssignments, setAvailableAssignments] = useState([]);
  // Available quizzes (from mentor)
  const [availableQuizzes, setAvailableQuizzes] = useState([]);
  
  // Student submission
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [submissionFile, setSubmissionFile] = useState(null);
  const [mySubmissions, setMySubmissions] = useState([]);
  const [myQuizAttempts, setMyQuizAttempts] = useState([]);

  const navigate = useNavigate();
  const userID = localStorage.getItem("userID") || "Unknown";
  const userName = localStorage.getItem("userName") || "Student";


  // Load data from localStorage
  useEffect(() => {
    // Load assignments uploaded by mentor
    const assignments = JSON.parse(localStorage.getItem("assignments")) || [];
    setAvailableAssignments(assignments);
    
    // Load quizzes uploaded by mentor
    const quizzes = JSON.parse(localStorage.getItem("quizzes")) || [];
    setAvailableQuizzes(quizzes);
    
    // Load student's previous submissions
    const submissions = JSON.parse(localStorage.getItem("studentSubmissions")) || [];
    const mySubs = submissions.filter(sub => sub.studentId === userID);
    setMySubmissions(mySubs);

    // Load student's quiz attempts
    const quizSubmissions = JSON.parse(localStorage.getItem("quizSubmissions")) || [];
    const myQuizSubs = quizSubmissions.filter(sub => sub.studentId === userID);
    setMyQuizAttempts(myQuizSubs);
  }, [userID]);

const handleLogout = () => {
  localStorage.removeItem("userID");
  localStorage.removeItem("role");
  localStorage.removeItem("userName");
  navigate("/");
};

  const handleFileChange = (e) => setSubmissionFile(e.target.files[0]);

  const hasSubmittedAssignment = (assignmentId) => {
    return mySubmissions.some(sub => sub.assignmentId === assignmentId);
  };

  // Check if student has attempted a quiz
  const hasAttemptedQuiz = (quizId) => {
    return myQuizAttempts.some(attempt => attempt.quizId === quizId);
  };

  // Get student's submission for a specific assignment
  const getStudentSubmission = (assignmentId) => {
    return mySubmissions.find(sub => sub.assignmentId === assignmentId);
  };

  // Get student's attempt for a specific quiz
  const getQuizAttempt = (quizId) => {
    return myQuizAttempts.find(attempt => attempt.quizId === quizId);
  };

  // Function to submit assignment
  const handleSubmitAssignment = (e) => {
    e.preventDefault();
    if (!selectedAssignment || !submissionFile) {
      alert("Please select an assignment and upload a file.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const existingSubmission = getStudentSubmission(selectedAssignment.id);
      const isResubmission = !!existingSubmission;

      const newSubmission = {
        id: isResubmission ? existingSubmission.id : Date.now().toString(),
        studentId: userID,
        studentName: userName,
        assignmentId: selectedAssignment.id,
        assignmentName: selectedAssignment.assignmentName,
        fileName: submissionFile.name,
        fileData: reader.result,
        submittedAt: new Date().toISOString(),
        status: isResubmission ? "Resubmitted" : "Submitted",
        grade: "",
        feedback: "",
        gradedAt: "",
        resubmissionCount: isResubmission ? (existingSubmission.resubmissionCount || 0) + 1 : 0,
        previousSubmissionDate: isResubmission ? existingSubmission.submittedAt : null
      };

      // Update local state
      if (isResubmission) {
        setMySubmissions(prev => 
          prev.map(sub => 
            sub.id === existingSubmission.id ? newSubmission : sub
          )
        );
      } else {
        setMySubmissions(prev => [...prev, newSubmission]);
      }

      // Save to localStorage
      const existingSubmissions = JSON.parse(localStorage.getItem("studentSubmissions")) || [];
      
      if (isResubmission) {
        const updatedSubmissions = existingSubmissions.map(sub =>
          sub.id === existingSubmission.id ? newSubmission : sub
        );
        localStorage.setItem("studentSubmissions", JSON.stringify(updatedSubmissions));
      } else {
        existingSubmissions.push(newSubmission);
        localStorage.setItem("studentSubmissions", JSON.stringify(existingSubmissions));
      }

      // Reset form
      setSelectedAssignment(null);
      setSubmissionFile(null);
      alert(`✅ Assignment ${isResubmission ? 'resubmitted' : 'submitted'} successfully!`);
    };

    reader.readAsDataURL(submissionFile);
  };

  // Function to handle quiz submission
  const handleQuizSubmit = (score, answers) => {
    const newAttempt = {
      id: Date.now().toString(),
      studentId: userID,
      studentName: userName,
      quizId: selectedQuiz.id,
      quizTitle: selectedQuiz.title,
      score: score,
      totalPoints: selectedQuiz.totalPoints,
      answers: answers,
      submittedAt: new Date().toISOString(),
      percentage: (score / selectedQuiz.totalPoints) * 100,
      passed: (score / selectedQuiz.totalPoints) * 100 >= selectedQuiz.passingScore
    };

    // Update local state
    setMyQuizAttempts(prev => [...prev, newAttempt]);

    // Save to localStorage
    const existingAttempts = JSON.parse(localStorage.getItem("quizSubmissions")) || [];
    existingAttempts.push(newAttempt);
    localStorage.setItem("quizSubmissions", JSON.stringify(existingAttempts));

    alert(`🎉 Quiz submitted! Your score: ${score}/${selectedQuiz.totalPoints}`);
  };

  // Function to download assignment file
  const handleDownloadAssignment = (assignment) => {
    if (assignment.fileData) {
      const link = document.createElement('a');
      link.href = assignment.fileData;
      link.download = assignment.fileName || 'assignment.pdf';
      link.click();
    }
  };

  // Function to view grade and feedback
  const handleViewGrade = (submission) => {
    if (submission.grade) {
      alert(`Grade: ${submission.grade}\nFeedback: ${submission.feedback || "No feedback provided"}`);
    } else {
      alert("This assignment hasn't been graded yet.");
    }
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case "assignments":
        return (
          <div className="panel">
            <h2>Available Assignments</h2>
            <div className="assignments-list">
              {availableAssignments.length === 0 ? (
                <p>No assignments available yet.</p>
              ) : (
                availableAssignments.map((assignment) => {
                  const hasSubmitted = hasSubmittedAssignment(assignment.id);
                  const submission = getStudentSubmission(assignment.id);
                  
                  return (
                    <div key={assignment.id} className="assignment-card">
                      <div className="assignment-info">
                        <h3>{assignment.assignmentName}</h3>
                        <p><strong>Due Date:</strong> {assignment.deadline}</p>
                        <p><strong>Uploaded:</strong> {new Date(assignment.createdAt).toLocaleDateString()}</p>
                        <p><strong>Type:</strong> {assignment.type === "quiz" ? "Quiz" : "Regular Assignment"}</p>
                        
                        {/* Submission Status */}
                        {hasSubmitted && (
                          <div className="submission-status">
                            <span className={`status ${submission.status.toLowerCase()}`}>
                              {submission.status}
                              {submission.resubmissionCount > 0 && ` (${submission.resubmissionCount + 1} attempt${submission.resubmissionCount + 1 > 1 ? 's' : ''})`}
                            </span>
                            {submission.submittedAt && (
                              <span className="submission-date">
                                Last submitted: {new Date(submission.submittedAt).toLocaleString()}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="assignment-actions">
                        <button 
                          onClick={() => handleDownloadAssignment(assignment)}
                          className="download-btn"
                        >
                          📥 Download
                        </button>
                        <button 
                          onClick={() => setSelectedAssignment(assignment)}
                          className={hasSubmitted ? "resubmit-btn" : "submit-btn"}
                        >
                          {hasSubmitted ? "🔄 Resubmit" : "📝 Submit"}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Submission Modal */}
            {selectedAssignment && (
              <div className="submission-modal">
                <div className="modal-content">
                  <h3>
                    {hasSubmittedAssignment(selectedAssignment.id) ? 'Resubmit' : 'Submit'} Assignment: {selectedAssignment.assignmentName}
                  </h3>
                  <div className="assignment-details">
                    <p><strong>Due Date:</strong> {selectedAssignment.deadline}</p>
                    <p><strong>Instructions:</strong> Download the assignment file above for details.</p>
                    
                    {hasSubmittedAssignment(selectedAssignment.id) && (
                      <div className="resubmission-notice">
                        ⚠️ You are about to resubmit this assignment. Your previous submission will be replaced.
                      </div>
                    )}
                  </div>
                  
                  <form onSubmit={handleSubmitAssignment}>
                    <label>Upload Your Submission:</label>
                    <input 
                      type="file" 
                      onChange={handleFileChange}
                      required
                    />
                    
                    <div className="modal-actions">
                      <button 
                        type="submit" 
                        className={hasSubmittedAssignment(selectedAssignment.id) ? "resubmit-assignment-btn" : "submit-assignment-btn"}
                      >
                        {hasSubmittedAssignment(selectedAssignment.id) ? 'Resubmit Assignment' : 'Submit Assignment'}
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setSelectedAssignment(null)}
                        className="cancel-btn"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        );

      case "quizzes":
        return (
          <div className="panel">
            <h2>Available Quizzes</h2>
            <div className="quizzes-list">
              {availableQuizzes.length === 0 ? (
                <p>No quizzes available yet.</p>
              ) : (
                availableQuizzes.map((quiz) => {
                  const hasAttempted = hasAttemptedQuiz(quiz.id);
                  const attempt = getQuizAttempt(quiz.id);
                  const percentage = attempt ? (attempt.score / quiz.totalPoints) * 100 : 0;
                  const passed = attempt ? percentage >= quiz.passingScore : false;
                  
                  return (
                    <div key={quiz.id} className="quiz-card">
                      <div className="quiz-info">
                        <h3>{quiz.title}</h3>
                        <p><strong>Questions:</strong> {quiz.questions.length}</p>
                        <p><strong>Total Points:</strong> {quiz.totalPoints}</p>
                        <p><strong>Passing Score:</strong> {quiz.passingScore}%</p>
                        <p><strong>Due Date:</strong> {quiz.deadline}</p>
                        
                        {hasAttempted && (
                          <div className="quiz-result">
                            <p><strong>Your Score:</strong> {attempt.score}/{quiz.totalPoints} ({percentage.toFixed(1)}%)</p>
                            <p><strong>Result:</strong> 
                              <span className={passed ? "pass" : "fail"}>
                                {passed ? "PASS" : "FAIL"}
                              </span>
                            </p>
                            <p><strong>Submitted:</strong> {new Date(attempt.submittedAt).toLocaleString()}</p>
                          </div>
                        )}
                      </div>
                      <div className="quiz-actions">
                        {!hasAttempted ? (
                          <button 
                            onClick={() => setSelectedQuiz(quiz)}
                            className="attempt-btn"
                          >
                            🎯 Attempt Quiz
                          </button>
                        ) : (
                          <button 
                            onClick={() => setSelectedQuiz(quiz)}
                            className="review-btn"
                          >
                            📋 Review Answers
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Quiz Attempt Modal */}
            {selectedQuiz && (
              <QuizAttemptModal 
                quiz={selectedQuiz}
                onClose={() => setSelectedQuiz(null)}
                onSubmit={handleQuizSubmit}
              />
            )}
          </div>
        );

      case "submissions":
        return (
          <div className="panel">
            <h2>My Submissions</h2>
            <div className="submissions-list">
              {mySubmissions.length === 0 ? (
                <p>No submissions yet.</p>
              ) : (
                mySubmissions.map((submission) => (
                  <div key={submission.id} className="submission-card">
                    <div className="submission-info">
                      <h3>{submission.assignmentName}</h3>
                      <p><strong>Submitted:</strong> {new Date(submission.submittedAt).toLocaleString()}</p>
                      <p><strong>Status:</strong> 
                        <span className={`status ${submission.status.toLowerCase()}`}>
                          {submission.status}
                          {submission.resubmissionCount > 0 && ` (${submission.resubmissionCount + 1} attempt${submission.resubmissionCount + 1 > 1 ? 's' : ''})`}
                        </span>
                      </p>
                      {submission.grade && (
                        <p><strong>Grade:</strong> 
                          <span className="grade">{submission.grade}</span>
                        </p>
                      )}
                    </div>
                    <div className="submission-actions">
                      {submission.grade ? (
                        <button 
                          onClick={() => handleViewGrade(submission)}
                          className="view-grade-btn"
                        >
                          📊 View Grade & Feedback
                        </button>
                      ) : (
                        <div className="submission-action-buttons">
                          <span className="pending">Awaiting Grade</span>
                          <button 
                            onClick={() => {
                              const assignment = availableAssignments.find(a => a.id === submission.assignmentId);
                              if (assignment) setSelectedAssignment(assignment);
                            }}
                            className="resubmit-small-btn"
                          >
                            🔄 Resubmit
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );

      case "grades":
        return (
          <div className="panel">
            <h2>My Grades</h2>
            
            <h3>Assignment Grades</h3>
            <div className="grades-list">
              {mySubmissions.filter(sub => sub.grade).length === 0 ? (
                <p>No assignment grades yet.</p>
              ) : (
                mySubmissions
                  .filter(sub => sub.grade)
                  .map((submission) => (
                    <div key={submission.id} className="grade-card">
                      <h3>{submission.assignmentName}</h3>
                      <div className="grade-details">
                        <p><strong>Grade:</strong> <span className="grade-value">{submission.grade}</span></p>
                        <p><strong>Graded on:</strong> {new Date(submission.gradedAt).toLocaleDateString()}</p>
                        <p><strong>Submission Attempts:</strong> {(submission.resubmissionCount || 0) + 1}</p>
                        {submission.feedback && (
                          <p><strong>Feedback:</strong> {submission.feedback}</p>
                        )}
                      </div>
                    </div>
                  ))
              )}
            </div>

            <h3>Quiz Results</h3>
            <div className="quiz-grades-list">
              {myQuizAttempts.length === 0 ? (
                <p>No quiz attempts yet.</p>
              ) : (
                myQuizAttempts.map((attempt) => (
                  <div key={attempt.id} className="quiz-grade-card">
                    <h3>{attempt.quizTitle}</h3>
                    <div className="quiz-grade-details">
                      <p><strong>Score:</strong> <span className="score-value">{attempt.score}/{attempt.totalPoints}</span></p>
                      <p><strong>Percentage:</strong> {attempt.percentage.toFixed(1)}%</p>
                      <p><strong>Result:</strong> 
                        <span className={attempt.passed ? "pass" : "fail"}>
                          {attempt.passed ? "PASS" : "FAIL"}
                        </span>
                      </p>
                      <p><strong>Submitted:</strong> {new Date(attempt.submittedAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div
      className="dashboard"
      style={{ background: `url(${studentBg}) no-repeat center center/cover` }}
    >
      {/* Sidebar */}
      <div
        className={`sidebar ${collapsed ? "collapsed" : ""} ${
          showSidebar ? "show" : ""
        }`}
      >
        <button className="collapse-btn" onClick={() => setCollapsed(!collapsed)}>
          ⇔
        </button>
        <div className="logo">StudentPortal</div>
        <nav>
          <a onClick={() => setActiveSection("")} className={activeSection === "" ? "active" : ""}>
            Dashboard
          </a>
          <a onClick={() => setActiveSection("assignments")} className={activeSection === "assignments" ? "active" : ""}>
            Available Assignments
          </a>
          <a onClick={() => setActiveSection("quizzes")} className={activeSection === "quizzes" ? "active" : ""}>
            Quizzes
          </a>
          <a onClick={() => setActiveSection("submissions")} className={activeSection === "submissions" ? "active" : ""}>
            My Submissions
          </a>
          <a onClick={() => setActiveSection("grades")} className={activeSection === "grades" ? "active" : ""}>
            My Grades
          </a>
        </nav>
      </div>

      {/* Main */}
      <div className="main">
        <div className="top-bar">
          <button className="hamburger" onClick={() => setShowSidebar(!showSidebar)}>☰</button>
          <h1>Welcome, {userName}</h1>
          <div className="top-right">
            <div className="user-info">ID: {userID} • Student</div>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        </div>

        {/* Main Dashboard content */}
        <div className="stats">
          <div className="stat-card">
            <h2>{availableAssignments.length + availableQuizzes.length}</h2>
            <p>Total Assignments</p>
          </div>
          <div className="stat-card">
            <h2>{mySubmissions.length + myQuizAttempts.length}</h2>
            <p>Total Submissions</p>
          </div>
          <div className="stat-card">
            <h2>{mySubmissions.filter(sub => sub.grade).length + myQuizAttempts.length}</h2>
            <p>Graded Work</p>
          </div>
        </div>

        <div className="actions">
          <div className="action-card" onClick={() => setActiveSection("assignments")}>
            📚 Assignments
          </div>
          <div className="action-card" onClick={() => setActiveSection("quizzes")}>
            🎯 Quizzes
          </div>
          <div className="action-card" onClick={() => setActiveSection("submissions")}>
            📝 My Submissions
          </div>
          <div className="action-card" onClick={() => setActiveSection("grades")}>
            📊 My Grades
          </div>
        </div>

        <div className="panel">
          <h2>Recent Activities</h2>
          <div className="recent-activities">
            {mySubmissions.slice(0, 2).map((submission) => (
              <div key={submission.id} className="activity-item">
                📄 Submitted: <strong>{submission.assignmentName}</strong>
              </div>
            ))}
            {myQuizAttempts.slice(0, 2).map((attempt) => (
              <div key={attempt.id} className="activity-item">
                🎯 Quiz: <strong>{attempt.quizTitle}</strong> - Score: {attempt.score}/{attempt.totalPoints}
              </div>
            ))}
            {mySubmissions.length === 0 && myQuizAttempts.length === 0 && (
              <p>No recent activities.</p>
            )}
          </div>
        </div>

        {/* Render active section below dashboard */}
        {renderActiveSection()}
      </div>
    </div>
  );
}