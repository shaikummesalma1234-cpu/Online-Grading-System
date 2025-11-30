import { useState } from "react";
import { signup } from "../api";   // ← path important

export default function Signup() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "student",
  });

  const [msg, setMsg] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await signup(form);
    setMsg(res.message || res.error);
  };

  return (
    <div style={styles.box}>
      <h2>Create Account</h2>

      <form style={styles.form} onSubmit={handleSubmit}>
        <input
          style={styles.input}
          name="name"
          placeholder="Name"
          value={form.name}
          onChange={handleChange}
        />

        <input
          style={styles.input}
          name="email"
          placeholder="Email"
          value={form.email}
          onChange={handleChange}
        />

        <input
          style={styles.input}
          name="password"
          placeholder="Password"
          type="password"
          value={form.password}
          onChange={handleChange}
        />

        <select
          style={styles.input}
          name="role"
          value={form.role}
          onChange={handleChange}
        >
          <option value="student">Student</option>
          <option value="teacher">Teacher</option>
        </select>

        <button style={styles.btn}>Signup</button>
      </form>

      {msg && <p>{msg}</p>}
    </div>
  );
}

const styles = {
  box: {
    width: "350px",
    margin: "40px auto",
    padding: "20px",
    borderRadius: "10px",
    boxShadow: "0 0 10px rgba(0,0,0,0.1)",
  },
  form: { display: "flex", flexDirection: "column", gap: "10px" },
  input: { padding: "12px", borderRadius: "6px", border: "1px solid gray" },
  btn: {
    padding: "12px",
    borderRadius: "6px",
    background: "blue",
    color: "white",
    border: "none",
  },
};
