const API_URL = "http://localhost:5000";  // your backend URL

// Signup
export const signup = async (data) => {
  const res = await fetch(`${API_URL}/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

// Login
export const login = async (data) => {
  const res = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

// Get all assignments
export const getAssignments = async () => {
  const res = await fetch(`${API_URL}/assignments`);
  return res.json();
};

// Create assignment (teacher)
export const createAssignment = async (data) => {
  const res = await fetch(`${API_URL}/assignments/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

// Submit assignment
export const submitAssignment = async (data) => {
  const res = await fetch(`${API_URL}/submissions/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};

// Get student submissions
export const getStudentSubmissions = async (studentId) => {
  const res = await fetch(`${API_URL}/submissions/student/${studentId}`);
  return res.json();
};

// Teacher: get all submissions
export const getAllSubmissions = async () => {
  const res = await fetch(`${API_URL}/submissions`);
  return res.json();
};

// Teacher: grade submission
export const gradeSubmission = async (data) => {
  const res = await fetch(`${API_URL}/submissions/grade`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return res.json();
};
