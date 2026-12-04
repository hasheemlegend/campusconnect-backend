const { Pool } = require("pg");

// Render will provide the database URL via an environment variable.
// When testing locally, you can paste your Render Internal Database URL here temporarily.
const connectionString = process.env.DATABASE_URL;

const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false } // Required for Render
});

async function setupDatabase() {
  try {
        await pool.query(`
      CREATE TABLE IF NOT EXISTS students (
        id TEXT PRIMARY KEY,
        name TEXT,
        email TEXT,
        department TEXT,
        "knownSkills" TEXT,
        "learnSkills" TEXT,
        method TEXT,
        availability TEXT
      );

      CREATE TABLE IF NOT EXISTS groups (
        id TEXT PRIMARY KEY,
        name TEXT,
        description TEXT,
        skill TEXT,
        creator TEXT,
        members TEXT
      );
    `);

    const res = await pool.query("SELECT COUNT(*) FROM students");
    const count = parseInt(res.rows[0].count);

    if (count === 0) {
      console.log("🌱 Seeding database with sample data...");
      
      const insertStudent = `
        INSERT INTO students (id, name, email, department, knownSkills, learnSkills, method, availability)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      `;

      const sampleStudents = [
        { id: "s1", name: "Ada Obi", email: "ada.obi@university.edu", department: "Computer Science", known: ["Web Development", "Data Analysis"], learn: ["UI/UX Design", "Digital Marketing"], method: "Hybrid", availability: "Weekends" },
        { id: "s2", name: "Tunde Bakare", email: "tunde.b@university.edu", department: "Mass Communication", known: ["Video Editing", "Content Writing"], learn: ["Web Development", "Digital Marketing"], method: "Online", availability: "Evenings" }
      ];

      for (let s of sampleStudents) {
        await pool.query(insertStudent, [s.id, s.name, s.email, s.department, JSON.stringify(s.known), JSON.stringify(s.learn), s.method, s.availability]);
      }

      console.log("✅ Sample data added.");
    }
  } catch (err) {
    console.error("Database setup error:", err);
  }
}

module.exports = { pool, setupDatabase };