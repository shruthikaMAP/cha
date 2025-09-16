const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");

// For INGRES, install npm ingres driver if available.
// Example uses sqlite3 for demo (replace with ingres client later).
const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database(":memory:");

// Create demo table
db.serialize(() => {
  db.run("CREATE TABLE students (id INTEGER, name TEXT, marks INTEGER)");
  db.run("INSERT INTO students VALUES (1, 'Alice', 85)");
  db.run("INSERT INTO students VALUES (2, 'Bob', 90)");
});

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.post("/query", (req, res) => {
  const { query } = req.body;
  if (!query) return res.json({ error: "No query provided" });

  const sql = query.trim().toLowerCase();

  if (sql.startsWith("select")) {
    db.all(query, [], (err, rows) => {
      if (err) return res.json({ error: err.message });
      res.json({ rows });
    });
  } else {
    db.run(query, function (err) {
      if (err) return res.json({ error: err.message });
      res.json({ message: `Query executed successfully (Rows affected: ${this.changes})` });
    });
  }
});

app.listen(5000, () => console.log("🚀 Server running on http://localhost:5000"));
