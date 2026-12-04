const express = require("express");
const cors = require("cors");
const { pool, setupDatabase } = require("./database"); 

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// GET ROUTES
app.get("/api/students", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM students");
    const formatted = result.rows.map(s => ({
      ...s,
      knownSkills: JSON.parse(s.knownskills), // Postgres lowercases column names
      learnSkills: JSON.parse(s.learnskills)
    }));
    res.json(formatted);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.get("/api/groups", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM groups");
    const formatted = result.rows.map(g => ({
      ...g,
      members: JSON.parse(g.members)
    }));
    res.json(formatted);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// POST ROUTES
app.post("/api/students", async (req, res) => {
  try {
    const { id, name, email, department, knownSkills, learnSkills, method, availability } = req.body;
        await pool.query(
      "INSERT INTO students (id, name, email, department, knownskills, learnskills, method, availability) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)",
      [id, name, email, department, JSON.stringify(knownSkills), JSON.stringify(learnSkills), method, availability]
    );

app.post("/api/groups", async (req, res) => {
  try {
    const { id, name, description, skill, creator, members } = req.body;
    await pool.query(
      "INSERT INTO groups (id, name, description, skill, creator, members) VALUES ($1, $2, $3, $4, $5, $6)",
      [id, name, description, skill, creator, JSON.stringify(members)]
    );
    res.status(201).json({ message: "Group created" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// UPDATE an existing student
app.put("/api/students/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, department, knownSkills, learnSkills, method, availability } = req.body;
    
    await pool.query(
      'UPDATE students SET name=$1, email=$2, department=$3, "knownSkills"=$4, "learnSkills"=$5, method=$6, availability=$7 WHERE id=$8',
      [name, email, department, JSON.stringify(knownSkills), JSON.stringify(learnSkills), method, availability, id]
    );
    
    res.json({ message: "Student updated successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Start server & setup DB
setupDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
  });
});