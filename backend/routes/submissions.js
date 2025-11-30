const express = require("express");
const pool = require("../db");

const router = express.Router();

/* ===========================
   STUDENT SUBMISSION
   POST /submissions/submit
=========================== */
router.post("/submit", async (req, res) => {
  try {
    const { assignment_id, student_id, answer } = req.body;

    await pool.query(
      "INSERT INTO submissions (assignment_id, student_id, answer) VALUES ($1,$2,$3)",
      [assignment_id, student_id, answer]
    );

    res.json({ message: "Submission uploaded successfully ✔️" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

/* ===========================
   STUDENT – VIEW THEIR SUBMISSIONS
   GET /submissions/student/:id
=========================== */
router.get("/student/:id", async (req, res) => {
  try {
    const studentId = req.params.id;

    const result = await pool.query(
      "SELECT * FROM submissions WHERE student_id = $1",
      [studentId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

/* ===========================
   TEACHER – VIEW ALL SUBMISSIONS
   GET /submissions
=========================== */
router.get("/", async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT submissions.*, users.name AS student_name, assignments.title AS assignment_title
      FROM submissions
      JOIN users ON submissions.student_id = users.id
      JOIN assignments ON submissions.assignment_id = assignments.id
      ORDER BY submissions.id DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

/* ===========================
   TEACHER – GRADE A SUBMISSION
   POST /submissions/grade
=========================== */
router.post("/grade", async (req, res) => {
  try {
    const { submission_id, grade, feedback } = req.body;

    await pool.query(
      "UPDATE submissions SET grade = $1, feedback = $2 WHERE id = $3",
      [grade, feedback, submission_id]
    );

    res.json({ message: "Submission graded successfully ✔️" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
