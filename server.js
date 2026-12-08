const express = require("express");
const cors = require("cors");
const { pool, setupDatabase } = require("./database"); 

const app = express();
const PORT = process.env.PORT || 3000;
app.use(cors());
app.use(express.json());

// --- STUDENTS ---
app.get("/api/students", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM students");
    res.json(result.rows.map(s => ({ ...s, knownSkills: JSON.parse(s.knownskills || "[]"), learnSkills: JSON.parse(s.learnskills || "[]") })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post("/api/students", async (req, res) => {
  try {
    const { id, name, email, department, knownSkills, learnSkills, method, availability, photo } = req.body;
    await pool.query(
      "INSERT INTO students (id, name, email, department, knownskills, learnskills, method, availability, photo) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)",
      [id, name, email, department, JSON.stringify(knownSkills), JSON.stringify(learnSkills), method, availability, photo || ""]
    );
    res.status(201).json({ message: "Created" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.put("/api/students/:id", async (req, res) => {
  try {
    const { name, email, department, knownSkills, learnSkills, method, availability, photo } = req.body;
    await pool.query(
      'UPDATE students SET name=$1, email=$2, department=$3, knownskills=$4, learnskills=$5, method=$6, availability=$7, photo=$8 WHERE id=$9',
      [name, email, department, JSON.stringify(knownSkills), JSON.stringify(learnSkills), method, availability, photo || "", req.params.id]
    );
    res.json({ message: "Updated" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// --- GROUPS ---
app.get("/api/groups", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM groups");
    res.json(result.rows.map(g => ({ ...g, members: JSON.parse(g.members || "[]") })));
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post("/api/groups", async (req, res) => {
  try {
    const { id, name, description, skill, creator, members } = req.body;
    await pool.query("INSERT INTO groups (id,name,description,skill,creator,members) VALUES ($1,$2,$3,$4,$5,$6)", [id, name, description, skill, creator, JSON.stringify(members)]);
    res.status(201).json({ message: "Created" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

// --- THE HUB (POSTS) ---
app.get("/api/posts", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM posts ORDER BY timestamp DESC");
    res.json(result.rows);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post("/api/posts", async (req, res) => {
  try {
    const { id, author, title, content, skill, timestamp } = req.body;
    await pool.query("INSERT INTO posts (id,author,title,content,skill,timestamp) VALUES ($1,$2,$3,$4,$5,$6)", [id, author, title, content, skill, timestamp]);
    res.status(201).json({ message: "Created" });
  } catch (err) { res.status(500).json({ error: err.message }); }
});

setupDatabase().then(() => {
  app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
});