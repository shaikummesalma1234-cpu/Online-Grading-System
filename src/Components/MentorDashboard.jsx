import React, { useState, useEffect } from "react";
import "./MentorDashboard.css";
import "../App.css";
import mentorBg from "../assets/mentor.jpg";
import { useNavigate } from "react-router-dom";

export default function MentorDashboard() {
  const [collapsed, setCollapsed] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [activeSection, setActiveSection] = useState("");

  // Upload assignments
  const [assignmentName, setAssignmentName] = useState("");
  const [deadline, setDeadline] = useState("");
  const [file, setFile] = useState(null);
  const [uploadedAssignments, setUploadedAssignments] = useState([]);
  
  // Student submissions and grading
  const [studentSubmissions, setStudentSubmissions] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [grade, setGrade] = useState("");
  const [feedback, setFeedback] = useState("");

  // Quiz/MCQ states
  const [quizTitle, setQuizTitle] = useState("");
  const [quizDeadline, setQuizDeadline] = useState("");
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState({
    question: "",
    type: "multiple-choice",
    options: ["", "", "", ""],
    correctAnswer: "",
    points: 1
  });
  const [passingScore, setPassingScore] = useState(70);
  const [uploadedQuizzes, setUploadedQuizzes] = useState([]);
  const [quizSubmissions, setQuizSubmissions] = useState([]);

  const navigate = useNavigate();
  const userID = localStorage.getItem("userID") || "Unknown";
  const userName = localStorage.getItem("userName") || "Mentor";


  // Load data from localStorage
  useEffect(() => {
    const savedAssignments = JSON.parse(localStorage.getItem("assignments")) || [];
    setUploadedAssignments(savedAssignments);
    
    const savedSubmissions = JSON.parse(localStorage.getItem("studentSubmissions")) || [];
    setStudentSubmissions(savedSubmissions);

    const savedQuizzes = JSON.parse(localStorage.getItem("quizzes")) || [];
    setUploadedQuizzes(savedQuizzes);

    const savedQuizSubmissions = JSON.parse(localStorage.getItem("quizSubmissions")) || [];
    setQuizSubmissions(savedQuizSubmissions);
  }, []);

const handleLogout = () => {
  localStorage.removeItem("userID");
  localStorage.removeItem("role");
  localStorage.removeItem("userName");
  navigate("/");
};

  const handleFileChange = (e) => setFile(e.target.files[0]);

  // Assignment upload function
  const handleUploadSubmit = (e) => {
    e.preventDefault();
    if (!assignmentName || !deadline || !file) {
      alert("Please fill all fields and select a file.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const newAssignment = {
        id: Date.now().toString(),
        assignmentName,
        deadline,
        fileName: file.name,
        fileData: reader.result,
        createdAt: new Date().toISOString(),
        type: "assignment"
      };

      setUploadedAssignments((prev) => [...prev, newAssignment]);
      const existing = JSON.parse(localStorage.getItem("assignments")) || [];
      existing.push(newAssignment);
      localStorage.setItem("assignments", JSON.stringify(existing));

      setAssignmentName("");
      setDeadline("");
      setFile(null);
      alert("✅ Assignment uploaded successfully!");
    };

    reader.readAsDataURL(file);
  };

  // Quiz creation functions
  const handleAddQuestion = () => {
    if (!currentQuestion.question || !currentQuestion.correctAnswer) {
      alert("Please fill question and correct answer.");
      return;
    }

    const newQuestion = {
      ...currentQuestion,
      id: Date.now().toString()
    };

    setQuestions([...questions, newQuestion]);
    setCurrentQuestion({
      question: "",
      type: "multiple-choice",
      options: ["", "", "", ""],
      correctAnswer: "",
      points: 1
    });
    alert("✅ Question added!");
  };

  const handleOptionChange = (index, value) => {
    const newOptions = [...currentQuestion.options];
    newOptions[index] = value;
    setCurrentQuestion({ ...currentQuestion, options: newOptions });
  };

  const handlePublishQuiz = () => {
    if (!quizTitle || !quizDeadline || questions.length === 0) {
      alert("Please fill quiz title, deadline and add at least one question.");
      return;
    }

    const newQuiz = {
      id: Date.now().toString(),
      title: quizTitle,
      deadline: quizDeadline,
      questions: questions,
      passingScore: passingScore,
      totalPoints: questions.reduce((sum, q) => sum + q.points, 0),
      createdAt: new Date().toISOString(),
      type: "quiz"
    };

    const updatedQuizzes = [...uploadedQuizzes, newQuiz];
    setUploadedQuizzes(updatedQuizzes);
    localStorage.setItem("quizzes", JSON.stringify(updatedQuizzes));

    // Reset form
    setQuizTitle("");
    setQuizDeadline("");
    setQuestions([]);
    setPassingScore(70);
    alert("✅ Quiz published successfully!");
  };

  const handleDeleteQuestion = (index) => {
    const newQuestions = questions.filter((_, i) => i !== index);
    setQuestions(newQuestions);
  };

  // Grading functions
  const handleViewSubmission = (submission) => {
    setSelectedSubmission(submission);
    setGrade(submission.grade || "");
    setFeedback(submission.feedback || "");
  };

  const handleSubmitGrade = (e) => {
    e.preventDefault();
    if (!selectedSubmission || !grade) {
      alert("Please enter a grade.");
      return;
    }

    const updatedSubmissions = studentSubmissions.map(sub => 
      sub.id === selectedSubmission.id 
        ? { 
            ...sub, 
            grade, 
            feedback,
            gradedAt: new Date().toISOString(),
            status: "Graded"
          }
        : sub
    );

    setStudentSubmissions(updatedSubmissions);
    localStorage.setItem("studentSubmissions", JSON.stringify(updatedSubmissions));
    
    alert("✅ Grade submitted successfully!");
    setSelectedSubmission(null);
    setGrade("");
    setFeedback("");
  };

  const handleDownloadSubmission = (submission) => {
    if (submission.fileData) {
      const link = document.createElement('a');
      link.href = submission.fileData;
      link.download = submission.fileName || 'submission.pdf';
      link.click();
    }
  };

  // View quiz results
  const handleViewQuizResults = (quiz) => {
    const quizSubs = quizSubmissions.filter(sub => sub.quizId === quiz.id);
    
    if (quizSubs.length === 0) {
      alert("No submissions for this quiz yet.");
      return;
    }

    let results = `Quiz: ${quiz.title}\n\n`;
    quizSubs.forEach((sub, index) => {
      const percentage = (sub.score / quiz.totalPoints) * 100;
      const passed = percentage >= quiz.passingScore;
      results += `${index + 1}. ${sub.studentName} - Score: ${sub.score}/${quiz.totalPoints} (${percentage.toFixed(1)}%) - ${passed ? 'PASS' : 'FAIL'}\n`;
    });

    alert(results);
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case "upload":
        return (
          <div className="panel">
            <h2>Upload Assignment</h2>
            <form onSubmit={handleUploadSubmit}>
              <label>Assignment Name:</label>
              <input
                type="text"
                value={assignmentName}
                onChange={(e) => setAssignmentName(e.target.value)}
                placeholder="Enter assignment name"
              />
              <label>Deadline:</label>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
              />
              <label>File:</label>
              <input type="file" onChange={handleFileChange} />
              <button type="submit">Upload</button>
            </form>

            <h3>Uploaded Assignments</h3>
            <ul className="assignments-list">
              {uploadedAssignments.map((assignment) => (
                <li key={assignment.id} className="assignment-item">
                  <div>
                    <strong>{assignment.assignmentName}</strong>
                    <br />
                    File: {assignment.fileName}
                    <br />
                    Due: {assignment.deadline}
                    <br />
                    Type: {assignment.type === "quiz" ? "Quiz" : "Assignment"}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        );

      case "create-quiz":
        return (
          <div className="panel">
            <h2>Create Quiz/MCQ Assignment</h2>
            
            <div className="quiz-form">
              <div className="form-group">
                <label>Quiz Title:</label>
                <input
                  type="text"
                  value={quizTitle}
                  onChange={(e) => setQuizTitle(e.target.value)}
                  placeholder="Enter quiz title"
                />
              </div>

              <div className="form-group">
                <label>Deadline:</label>
                <input
                  type="date"
                  value={quizDeadline}
                  onChange={(e) => setQuizDeadline(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Passing Score (%):</label>
                <input
                  type="number"
                  value={passingScore}
                  onChange={(e) => setPassingScore(e.target.value)}
                  min="0"
                  max="100"
                />
              </div>

              <div className="question-form">
                <h3>Add Question</h3>
                
                <div className="form-group">
                  <label>Question:</label>
                  <textarea
                    value={currentQuestion.question}
                    onChange={(e) => setCurrentQuestion({...currentQuestion, question: e.target.value})}
                    placeholder="Enter your question"
                    rows="3"
                  />
                </div>

                <div className="form-group">
                  <label>Question Type:</label>
                  <select
                    value={currentQuestion.type}
                    onChange={(e) => setCurrentQuestion({...currentQuestion, type: e.target.value})}
                  >
                    <option value="multiple-choice">Multiple Choice</option>
                    <option value="true-false">True/False</option>
                    <option value="short-answer">Short Answer</option>
                  </select>
                </div>

                {currentQuestion.type === "multiple-choice" && (
                  <div className="form-group">
                    <label>Options:</label>
                    {currentQuestion.options.map((option, index) => (
                      <input
                        key={index}
                        type="text"
                        value={option}
                        onChange={(e) => handleOptionChange(index, e.target.value)}
                        placeholder={`Option ${index + 1}`}
                      />
                    ))}
                  </div>
                )}

                <div className="form-group">
                  <label>Correct Answer:</label>
                  {currentQuestion.type === "multiple-choice" ? (
                    <select
                      value={currentQuestion.correctAnswer}
                      onChange={(e) => setCurrentQuestion({...currentQuestion, correctAnswer: e.target.value})}
                    >
                      <option value="">Select correct option</option>
                      {currentQuestion.options.map((option, index) => (
                        <option key={index} value={option}>
                          {option || `Option ${index + 1}`}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="text"
                      value={currentQuestion.correctAnswer}
                      onChange={(e) => setCurrentQuestion({...currentQuestion, correctAnswer: e.target.value})}
                      placeholder="Enter correct answer"
                    />
                  )}
                </div>

                <div className="form-group">
                  <label>Points:</label>
                  <input
                    type="number"
                    value={currentQuestion.points}
                    onChange={(e) => setCurrentQuestion({...currentQuestion, points: parseInt(e.target.value) || 1})}
                    min="1"
                  />
                </div>

                <button type="button" onClick={handleAddQuestion} className="add-question-btn">
                  ➕ Add Question
                </button>
              </div>

              <div className="questions-list">
                <h3>Questions ({questions.length})</h3>
                {questions.map((question, index) => (
                  <div key={question.id} className="question-item">
                    <div className="question-content">
                      <strong>Q{index + 1}:</strong> {question.question}
                      <br />
                      <small>Type: {question.type} | Points: {question.points}</small>
                      <br />
                      <small>Answer: {question.correctAnswer}</small>
                    </div>
                    <button 
                      onClick={() => handleDeleteQuestion(index)}
                      className="delete-btn"
                    >
                      🗑️
                    </button>
                  </div>
                ))}
              </div>

              {questions.length > 0 && (
                <button onClick={handlePublishQuiz} className="publish-quiz-btn">
                  🚀 Publish Quiz
                </button>
              )}
            </div>

            <h3>Published Quizzes</h3>
            <div className="quizzes-list">
              {uploadedQuizzes.map((quiz) => (
                <div key={quiz.id} className="quiz-item">
                  <div className="quiz-info">
                    <strong>{quiz.title}</strong>
                    <br />
                    Questions: {quiz.questions.length} | Total Points: {quiz.totalPoints}
                    <br />
                    Passing Score: {quiz.passingScore}% | Due: {quiz.deadline}
                  </div>
                  <div className="quiz-actions">
                    <button 
                      onClick={() => handleViewQuizResults(quiz)}
                      className="results-btn"
                    >
                      📊 View Results
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        );

      case "review":
        return (
          <div className="panel">
            <h2>Review Submissions</h2>
            
            <div className="submissions-list">
              <h3>Student Submissions ({studentSubmissions.length})</h3>
              {studentSubmissions.length === 0 ? (
                <p>No submissions yet.</p>
              ) : (
                studentSubmissions.map((submission) => (
                  <div key={submission.id} className="submission-item">
                    <div className="submission-info">
                      <strong>{submission.studentName}</strong>
                      <br />
                      Assignment: {submission.assignmentName}
                      <br />
                      Submitted: {new Date(submission.submittedAt).toLocaleDateString()}
                      <br />
                      Status: <span className={`status ${submission.status?.toLowerCase() || 'submitted'}`}>
                        {submission.status || "Submitted"}
                      </span>
                      {submission.grade && (
                        <>
                          <br />
                          Grade: <strong>{submission.grade}</strong>
                        </>
                      )}
                    </div>
                    <div className="submission-actions">
                      <button 
                        onClick={() => handleViewSubmission(submission)}
                        className="action-btn view-btn"
                      >
                        👁️ View
                      </button>
                      <button 
                        onClick={() => handleDownloadSubmission(submission)}
                        className="action-btn download-btn"
                      >
                        📥 Download
                      </button>
                      {!submission.grade && (
                        <button 
                          onClick={() => handleViewSubmission(submission)}
                          className="action-btn grade-btn"
                        >
                          📝 Grade
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>

            {selectedSubmission && (
              <div className="grading-modal">
                <div className="modal-content">
                  <h3>Grade Submission</h3>
                  <div className="submission-details">
                    <p><strong>Student:</strong> {selectedSubmission.studentName}</p>
                    <p><strong>Assignment:</strong> {selectedSubmission.assignmentName}</p>
                    <p><strong>Submitted:</strong> {new Date(selectedSubmission.submittedAt).toLocaleString()}</p>
                  </div>
                  
                  <form onSubmit={handleSubmitGrade}>
                    <label>Grade:</label>
                    <input
                      type="text"
                      value={grade}
                      onChange={(e) => setGrade(e.target.value)}
                      placeholder="Enter grade (e.g., A, 95/100)"
                      required
                    />
                    
                    <label>Feedback:</label>
                    <textarea
                      value={feedback}
                      onChange={(e) => setFeedback(e.target.value)}
                      placeholder="Provide feedback to the student..."
                      rows="4"
                    />
                    
                    <div className="modal-actions">
                      <button type="submit" className="submit-grade-btn">
                        Submit Grade
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setSelectedSubmission(null)}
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

      case "grades":
        return (
          <div className="panel">
            <h2>Graded Submissions</h2>
            <div className="graded-list">
              {studentSubmissions
                .filter(sub => sub.grade)
                .map((submission) => (
                  <div key={submission.id} className="graded-item">
                    <strong>{submission.studentName}</strong> - {submission.assignmentName}
                    <br />
                    Grade: <span className="grade-badge">{submission.grade}</span>
                    <br />
                    Graded on: {new Date(submission.gradedAt).toLocaleDateString()}
                    {submission.feedback && (
                      <>
                        <br />
                        Feedback: {submission.feedback}
                      </>
                    )}
                  </div>
                ))}
            </div>

            <h3>Quiz Results</h3>
            <div className="quiz-results">
              {quizSubmissions.map((submission) => {
                const quiz = uploadedQuizzes.find(q => q.id === submission.quizId);
                if (!quiz) return null;
                
                const percentage = (submission.score / quiz.totalPoints) * 100;
                const passed = percentage >= quiz.passingScore;
                
                return (
                  <div key={submission.id} className="quiz-result-item">
                    <strong>{submission.studentName}</strong> - {quiz.title}
                    <br />
                    Score: {submission.score}/{quiz.totalPoints} ({percentage.toFixed(1)}%)
                    <br />
                    Result: <span className={passed ? "pass" : "fail"}>
                      {passed ? "PASS" : "FAIL"}
                    </span>
                    <br />
                    Submitted: {new Date(submission.submittedAt).toLocaleDateString()}
                  </div>
                );
              })}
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
      style={{ background: `url(${mentorBg}) no-repeat center center/cover` }}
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
        <div className="logo">MentorPortal</div>
        <nav>
          <a onClick={() => setActiveSection("")} className={activeSection === "" ? "active" : ""}>
            Dashboard
          </a>
          <a onClick={() => setActiveSection("upload")} className={activeSection === "upload" ? "active" : ""}>
            Upload Assignments
          </a>
          <a onClick={() => setActiveSection("create-quiz")} className={activeSection === "create-quiz" ? "active" : ""}>
            Create Quiz
          </a>
          <a onClick={() => setActiveSection("review")} className={activeSection === "review" ? "active" : ""}>
            Review Submissions
          </a>
          <a onClick={() => setActiveSection("grades")} className={activeSection === "grades" ? "active" : ""}>
            Grades & Results
          </a>
        </nav>
      </div>

      {/* Main */}
      <div className="main">
        <div className="top-bar">
          <button className="hamburger" onClick={() => setShowSidebar(!showSidebar)}>☰</button>
          <h1>Welcome, {userName}</h1>
          <div className="top-right">
            <div className="user-info">ID: {userID} • Mentor</div>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        </div>

        {/* Main Dashboard content */}
        <div className="stats">
          <div className="stat-card">
            <h2>{studentSubmissions.filter(sub => !sub.grade).length}</h2>
            <p>Reviews Due</p>
          </div>
          <div className="stat-card">
            <h2>{uploadedQuizzes.length}</h2>
            <p>Quizzes Created</p>
          </div>
          <div className="stat-card">
            <h2>{quizSubmissions.length}</h2>
            <p>Quiz Attempts</p>
          </div>
        </div>

        <div className="actions">
          <div className="action-card" onClick={() => setActiveSection("upload")}>📝 Upload Assignments</div>
          <div className="action-card" onClick={() => setActiveSection("create-quiz")}>📊 Create Quiz</div>
          <div className="action-card" onClick={() => setActiveSection("review")}>📑 Review Submissions</div>
          <div className="action-card" onClick={() => setActiveSection("grades")}>📈 View Results</div>
        </div>

        <div className="panel">
          <h2>Recent Activity</h2>
          <div className="recent-activity">
            {uploadedQuizzes.slice(0, 2).map((quiz) => (
              <div key={quiz.id} className="activity-item">
                🆕 Created Quiz: <strong>{quiz.title}</strong>
              </div>
            ))}
            {studentSubmissions.slice(0, 3).map((submission) => (
              <div key={submission.id} className="activity-item">
                📨 New submission from <strong>{submission.studentName}</strong>
              </div>
            ))}
          </div>
        </div>

        {/* Render active section below dashboard */}
        {renderActiveSection()}
      </div>
    </div>
  );
}