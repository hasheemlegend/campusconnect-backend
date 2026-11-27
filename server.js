const express = require("express");
const cors = require("cors");
const db = require("./database"); 

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// ==========================================
// GET ROUTES (Reading Data)
// ==========================================

app.get("/api/students", (req, res) => {
  const students = db.prepare("SELECT * FROM students").all();
  const formatted = students.map(s => ({
    ...s,
    knownSkills: JSON.parse(s.knownSkills),
    learnSkills: JSON.parse(s.learnSkills)
  }));
  res.json(formatted);
});

app.get("/api/groups", (req, res) => {
  const groups = db.prepare("SELECT * FROM groups").all();
  const formatted = groups.map(g => ({
    ...g,
    members: JSON.parse(g.members)
  }));
  res.json(formatted);
});

// ==========================================
// POST ROUTES (Writing Data)
// ==========================================

// Save a new student
app.post("/api/students", (req, res) => {
  try {
    const { id, name, email, department, knownSkills, learnSkills, method, availability } = req.body;
    
    const insert = db.prepare(`
      INSERT INTO students (id, name, email, department, knownSkills, learnSkills, method, availability)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    insert.run(
      id, name, email, department, 
      JSON.stringify(knownSkills), 
      JSON.stringify(learnSkills), 
      method, availability
    );
    
    res.status(201).json({ message: "Student created successfully" });
  } catch (error) {
    console.error("Error saving student:", error);
    res.status(500).json({ error: "Failed to save student" });
  }
});

// Save a new group
app.post("/api/groups", (req, res) => {
  try {
    const { id, name, description, skill, creator, members } = req.body;
    
    const insert = db.prepare(`
      INSERT INTO groups (id, name, description, skill, creator, members)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    insert.run(id, name, description, skill, creator, JSON.stringify(members));
    
    res.status(201).json({ message: "Group created successfully" });
  } catch (error) {
    console.error("Error saving group:", error);
    res.status(500).json({ error: "Failed to save group" });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});