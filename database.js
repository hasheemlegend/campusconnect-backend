const Database = require("better-sqlite3");
const db = new Database("campusconnect.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS students (
    id TEXT PRIMARY KEY,
    name TEXT,
    email TEXT,
    department TEXT,
    knownSkills TEXT,
    learnSkills TEXT,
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

const count = db.prepare("SELECT COUNT(*) AS count FROM students").get();

if (count.count === 0) {
  console.log("🌱 Seeding database with sample data...");
  
  const insertStudent = db.prepare(`
    INSERT INTO students (id, name, email, department, knownSkills, learnSkills, method, availability)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const sampleStudents = [
    { id: "s1", name: "Ada Obi", email: "ada.obi@university.edu", department: "Computer Science", known: ["Web Development", "Data Analysis"], learn: ["UI/UX Design", "Digital Marketing"], method: "Hybrid", availability: "Weekends" },
    { id: "s2", name: "Tunde Bakare", email: "tunde.b@university.edu", department: "Mass Communication", known: ["Video Editing", "Content Writing"], learn: ["Web Development", "Digital Marketing"], method: "Online", availability: "Evenings" },
    { id: "s3", name: "Chiamaka Eze", email: "chiamaka.e@university.edu", department: "Fine Arts", known: ["Graphic Design", "UI/UX Design", "Photography"], learn: ["Web Development", "Public Speaking"], method: "In-person", availability: "Weekdays" }
  ];

  sampleStudents.forEach(s => {
    insertStudent.run(s.id, s.name, s.email, s.department, JSON.stringify(s.known), JSON.stringify(s.learn), s.method, s.availability);
  });

  const insertGroup = db.prepare(`
    INSERT INTO groups (id, name, description, skill, creator, members)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const sampleGroups = [
    { id: "g1", name: "JavaScript Study Circle", description: "We meet weekly to practise vanilla JS and build mini-projects.", skill: "Web Development", creator: "Ada Obi", members: ["Ada Obi", "Kelechi Nwosu"] }
  ];

  sampleGroups.forEach(g => {
    insertGroup.run(g.id, g.name, g.description, g.skill, g.creator, JSON.stringify(g.members));
  });

  console.log("✅ Sample data added.");
}

module.exports = db; // <--- THIS MUST BE THE VERY LAST LINE