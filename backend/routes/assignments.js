const express = require("express");
const pool = require("../db");

const router = express.Router();

/* ===========================
   CREATE ASSIGNMENT (Teacher)
   POST /assignments/create
=========================== */
router.post("/create", async (req, res) => {
  try {
    const { title, description, due_date, created_by } = req.body;

    await pool.query(
      "INSERT INTO assignments (title, description, due_date, created_by) VALUES ($1,$2,$3,$4)",
      [title, description, due_date, created_by]
    );

    res.json({ message: "Assignment created successfully ✔️" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

/* ===========================
   GET ALL ASSIGNMENTS
   GET /assignments
=========================== */
router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM assignments ORDER BY id DESC");
    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error" });
  }
});

module.exports = router;
