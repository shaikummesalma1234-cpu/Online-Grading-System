import React, { useState } from "react";
import "./Login.css";
import { useNavigate } from "react-router-dom";
import "../App.css";
import loginBg from "../assets/login.jpg";

export default function Login() {
  const [id, setId] = useState("");
  const [pass, setPass] = useState("");
  const [role, setRole] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [registerType, setRegisterType] = useState("");
  const [email, setEmail] = useState("");
  const navigate = useNavigate();

  // Detect role based on input
  const handleInput = (e) => {
    const value = e.target.value;
    setId(value);

    if (/^\d{10}$/.test(value)) setRole("student");
    else if (/[a-zA-Z]/.test(value) && /\d/.test(value)) setRole("mentor");
    else setRole("");
  };

  /* ===============================
        LOGIN — ONLY IF SIGNED UP
     =============================== */
  const handleSubmit = (e) => {
    e.preventDefault();

    const users = JSON.parse(localStorage.getItem("users")) || [];

    // Find registered user
    const user = users.find((u) => u.id === id);

    if (!user) {
      alert("User not found! Please register first.");
      return;
    }

    if (user.password !== pass) {
      alert("Incorrect password!");
      return;
    }

    // Save login session
    localStorage.setItem("userID", user.id);
    localStorage.setItem("role", user.role);

    // Redirect based on REAL registered role
    if (user.role === "student") navigate("/student");
    else if (user.role === "mentor") navigate("/mentor");
  };

  /* ===============================
        REGISTRATION — SAVE USER
     =============================== */
  const handleRegisterSubmit = (e) => {
    e.preventDefault();

    const users = JSON.parse(localStorage.getItem("users")) || [];

    // Check if user ID already exists
    const exists = users.find((u) => u.id === id);
    if (exists) {
      alert("User already exists! Please login.");
      return;
    }

    const newUser = {
      id: id,
      email: email,
      password: pass,
      role: registerType, // student or mentor
    };

    users.push(newUser);
    localStorage.setItem("users", JSON.stringify(users));

    alert("Registration successful! You can now login.");

    setIsRegistering(false);
    setRegisterType("");
    setEmail("");
    setPass("");
    setId("");
  };

  /* ===============================
        REGISTER FORM UI
     =============================== */
  const renderRegisterForm = () => {
    if (!registerType) {
      return (
        <div className="register-options">
          <h3>Register As</h3>
          <button
            type="button"
            className="role-btn"
            onClick={() => setRegisterType("student")}
          >
            Student
          </button>
          <button
            type="button"
            className="role-btn"
            onClick={() => setRegisterType("mentor")}
          >
            Mentor
          </button>
          <button
            type="button"
            className="back-btn"
            onClick={() => setIsRegistering(false)}
          >
            Back to Login
          </button>
        </div>
      );
    }

    return (
      <form onSubmit={handleRegisterSubmit}>
        <h3>Register as {registerType.toUpperCase()}</h3>

        <input
          type="text"
          placeholder={
            registerType === "student"
              ? "Student ID (10 digits)"
              : "Mentor ID (letters + numbers)"
          }
          value={id}
          onChange={handleInput}
          required
        />

        <input
          type="email"
          value={email}
          placeholder="Email"
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <input
          type="password"
          value={pass}
          placeholder="Password"
          onChange={(e) => setPass(e.target.value)}
          required
        />

        <button type="submit">Register</button>

        <button
          type="button"
          className="back-btn"
          onClick={() => setRegisterType("")}
        >
          Back
        </button>
      </form>
    );
  };

  /* ===============================
        LOGIN FORM UI
     =============================== */
  const renderLoginForm = () => (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Enter ID"
        value={id}
        onChange={handleInput}
        required
      />
      <input
        type="password"
        placeholder="Password"
        value={pass}
        onChange={(e) => setPass(e.target.value)}
        required
      />
      <button type="submit">Login</button>

      <div className="role-info">
        {role && `Detected Role: ${role.toUpperCase()}`}
      </div>

      <a
        href="#"
        onClick={(e) => {
          e.preventDefault();
          setIsRegistering(true);
        }}
      >
        Create New Account
      </a>
      <a href="#">Forgot Password?</a>
    </form>
  );

  return (
    <div
      className="login-page"
      style={{
        background: `url(${loginBg}) no-repeat center center/cover`,
      }}
    >
      <div className="login-box">
        <h2>
          {isRegistering
            ? "Assignment Portal Register"
            : "Assignment Portal Login"}
        </h2>

        {isRegistering ? renderRegisterForm() : renderLoginForm()}
      </div>
    </div>
  );
}
