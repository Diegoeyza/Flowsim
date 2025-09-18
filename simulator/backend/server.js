const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/hello", (req, res) => {
  res.json({ message: "Hello from backend!" });
});


const PORT = 4000;
app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});

let processes = []; // in-memory

app.get("/api/processes", (req, res) => res.json(processes));

app.post("/api/processes", (req, res) => {
  const newProc = { id: Date.now(), ...req.body };
  processes.push(newProc);
  res.json(newProc);
});



// USERS
app.post("/api/users", async (req, res) => {
  const { firebase_uid, email, name } = req.body;

  if (!firebase_uid || !email) {
    return res.status(400).json({ error: "firebase_uid and email are required" });
  }

  try {
    console.log(`in login with id=${firebase_uid} mail=${email} name=${name}`)
    const query = `
      INSERT INTO users (firebase_uid, email, name)
      VALUES ($1, $2, $3)
      ON CONFLICT (firebase_uid) DO UPDATE
        SET email = EXCLUDED.email,
            name = EXCLUDED.name
      RETURNING *;
    `;
    const values = [firebase_uid, email, name];

    const result = await pool.query(query, values);
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error inserting user:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// For firebase ids (fetch user by id)
app.get("/api/users/:uid", async (req, res) => {
  const { uid } = req.params;
  try {
    const result = await pool.query(
      "SELECT * FROM users WHERE firebase_uid = $1",
      [uid]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: "User not found" });
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error fetching user:", err);
    res.status(500).json({ error: "Database error" });
  }
});

//-------------------------------------------------------------------

// PROJECTS

app.post("/api/projects", async (req, res) => {
  const { user_id, name, description } = req.body;

  if (!user_id || !name) {
    return res.status(400).json({ error: "user_id and name are required" });
  }

  try {
    const query = `
      INSERT INTO projects (user_id, name, description)
      VALUES ($1, $2, $3)
      RETURNING *;
    `;
    const values = [user_id, name, description];

    const result = await pool.query(query, values);
    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error creating project:", err);
    res.status(500).json({ error: "Database error" });
  }
});


// fetch projects from the db
app.get("/api/projects", async (req, res) => {
  const { user_id } = req.query;
  if (!user_id) return res.status(400).json({ error: "user_id required" });

  try {
    const result = await pool.query(
      "SELECT * FROM projects WHERE user_id = $1 ORDER BY created_at DESC",
      [user_id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Database error" });
  }
});

// get a project by its id
app.get("/api/projects/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      "SELECT * FROM projects WHERE id = $1",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Project not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error fetching project:", err);
    res.status(500).json({ error: "Database error" });
  }
});

