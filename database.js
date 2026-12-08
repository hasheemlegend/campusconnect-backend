const { Pool } = require("pg");

const connectionString = process.env.DATABASE_URL;
const pool = new Pool({ connectionString, ssl: { rejectUnauthorized: false } });

async function setupDatabase() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS students (
        id TEXT PRIMARY KEY, name TEXT, email TEXT, department TEXT,
        knownskills TEXT, learnskills TEXT, method TEXT, availability TEXT, photo TEXT
      );
      CREATE TABLE IF NOT EXISTS groups (
        id TEXT PRIMARY KEY, name TEXT, description TEXT, skill TEXT, creator TEXT, members TEXT
      );
      CREATE TABLE IF NOT EXISTS posts (
        id TEXT PRIMARY KEY, author TEXT, title TEXT, content TEXT, skill TEXT, timestamp BIGINT
      );
    `);

    const res = await pool.query("SELECT COUNT(*) FROM students");
    if (parseInt(res.rows[0].count) === 0) {
      console.log("🌱 Seeding database...");
      const insertStudent = `INSERT INTO students (id, name, email, department, knownskills, learnskills, method, availability, photo) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`;
      await pool.query(insertStudent, ["s1", "Ada Obi", "ada@uni.edu", "Computer Science", JSON.stringify(["Web Dev"]), JSON.stringify(["UI/UX"]), "Hybrid", "Weekends", ""]);
      await pool.query(insertStudent, ["s2", "Tunde Bakare", "tunde@uni.edu", "Mass Comm", JSON.stringify(["Video"]), JSON.stringify(["Web Dev"]), "Online", "Evenings", ""]);
      console.log("✅ Sample data added.");
    }
  } catch (err) { console.error("Database setup error:", err); }
}
module.exports = { pool, setupDatabase };