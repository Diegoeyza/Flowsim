const express = require("express");
const cors = require("cors");
const pool = require("./db");
const resetDatabase = require("./resetDb");
const simulation = require("./simulation/sim");
const bodyParser = require("body-parser");

const app = express();

app.use(bodyParser.json({ limit: "50mb" }));
app.use(bodyParser.urlencoded({ limit: "50mb", extended: true }));

app.use(cors());
app.use(express.json());

app.get("/api/reset-db-5555", async (req, res) => {
  try {
    await resetDatabase();
    res.send("Database reset successfully!");
  } catch (err) {
    res.status(500).send(err.message);
  }
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend running at http://localhost:${PORT}`);
});

// USERS
app.post("/api/users", async (req, res) => {
  const { firebase_uid, email, name } = req.body;

  if (!firebase_uid || !email) {
    return res
      .status(400)
      .json({ error: "firebase_uid and email are required" });
  }

  try {
    console.log(`in login with id=${firebase_uid} mail=${email} name=${name}`);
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
    if (result.rows.length === 0)
      return res.status(404).json({ error: "User not found" });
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
    const result = await pool.query("SELECT * FROM projects WHERE id = $1", [
      id,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Project not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error fetching project:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// Delete a project by ID
app.delete("/api/projects/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      "DELETE FROM projects WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Project not found" });
    }

    res.json({ message: "Project deleted", project: result.rows[0] });
  } catch (err) {
    console.error("Error deleting project:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// -----------------------------------------------------------------------------------------------------------------------------

// PROCESSES

// Get all processes for a project
app.get("/api/projects/:projectId/processes", async (req, res) => {
  const { projectId } = req.params;
  try {
    const result = await pool.query(
      "SELECT * FROM processes WHERE project_id = $1 ORDER BY created_at ASC",
      [projectId]
    );
    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching processes:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// Create a new process
app.post("/api/processes", async (req, res) => {
  const { project_id, name, config } = req.body;

  if (!project_id || !name) {
    return res.status(400).json({ error: "project_id and name are required" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO processes (project_id, name, config) 
       VALUES ($1, $2, $3) 
       RETURNING *`,
      [project_id, name, config || {}]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Error creating process:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// Get a single process by ID
app.get("/api/processes/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query("SELECT * FROM processes WHERE id = $1", [
      id,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Process not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error fetching process:", err);
    res.status(500).json({ error: "Failed to fetch process" });
  }
});

// Delete a process by ID
app.delete("/api/processes/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      "DELETE FROM processes WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Process not found" });
    }

    res.json({ message: "Process deleted", process: result.rows[0] });
  } catch (err) {
    console.error("Error deleting process:", err);
    res.status(500).json({ error: "Database error" });
  }
});

//Update a process name
app.put("/api/processes/:id", async (req, res) => {
  const { id } = req.params;
  const { name } = req.body;

  if (!name) return res.status(400).json({ error: "Name is required" });

  try {
    const result = await pool.query(
      "UPDATE processes SET name = $1, updated_at = NOW() WHERE id = $2 RETURNING *",
      [name, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Process not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error updating process:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// Save/update process config
app.put("/api/processes/:processId/config", async (req, res) => {
  const { processId } = req.params;
  const { config } = req.body; // expects { nodes, edges, models }

  try {
    const result = await pool.query(
      `UPDATE processes
       SET config = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [config, processId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Process not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error saving process config:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// Get process config
app.get("/api/processes/:processId/config", async (req, res) => {
  const { processId } = req.params;

  try {
    const result = await pool.query(
      "SELECT config FROM processes WHERE id = $1",
      [processId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Process not found" });
    }

    res.json(result.rows[0].config);
  } catch (err) {
    console.error("Error fetching process config:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// Get all process configs for a project
app.get("/api/projects/:projectId/processes/configs", async (req, res) => {
  const { projectId } = req.params;

  try {
    const result = await pool.query(
      "SELECT id, name, config FROM processes WHERE project_id = $1 ORDER BY created_at ASC",
      [projectId]
    );

    if (result.rows.length === 0) {
      return res
        .status(404)
        .json({ error: "No processes found for this project" });
    }

    res.json(result.rows); // returns array of { id, config } with the config having the data of the process
  } catch (err) {
    console.error("Error fetching process configs:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// SIMULATIONS ---------------------------------------------------------------------------------------------

// Process sim
app.put("/api/processes/:processId/simulate", async (req, res) => {
  const { processId } = req.params;
  const { config } = req.body; // expects { nodes, edges, models }

  console.log("HELLO RUFUS");
  const out = simulation(config);
  res.json({ ok: true, data: out });
});

// Save a new simulation for a process
app.post("/api/processes/:processId/simulations", async (req, res) => {
  const { processId } = req.params;
  const { config, result } = req.body; // expects { config: {...}, result: {...} }

  try {
    const insert = await pool.query(
      `INSERT INTO simulations (process_id, config, result)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [processId, config, result]
    );

    res.status(201).json(insert.rows[0]); // includes the generated id
  } catch (err) {
    console.error("Error saving simulation:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// Get a single simulation by ID
app.get("/api/simulations/:simulationId", async (req, res) => {
  const { simulationId } = req.params;

  try {
    const result = await pool.query(`SELECT * FROM simulations WHERE id = $1`, [
      simulationId,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Simulation not found" });
    }
    console.log("getting simulation shared");

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error fetching simulation:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// -------------------------------------------------------------------------------------------

// ELEMENTS

// Create a new element
app.post("/api/elements", async (req, res) => {
  // console.log("Received element:", JSON.stringify(req.body, null, 2));
  const { project_id, name, type, data } = req.body;

  if (!project_id || !name) {
    return res.status(400).json({ error: "project_id and name are required" });
  }

  try {
    const jsonData = typeof data === "string" ? JSON.parse(data) : data;

    const result = await pool.query(
      `INSERT INTO elements (project_id, name, type, data) 
      VALUES ($1, $2, $3, $4)
      RETURNING *`,
      [project_id, name, type || null, JSON.stringify(jsonData)]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Error creating element:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// Get all elements for a project
app.get("/api/projects/:projectId/elements", async (req, res) => {
  const { projectId } = req.params;

  try {
    const result = await pool.query(
      "SELECT * FROM elements WHERE project_id = $1 ORDER BY created_at DESC",
      [projectId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error("Error fetching elements:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// Delete an element
app.delete("/api/elements/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const result = await pool.query(
      "DELETE FROM elements WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0)
      return res.status(404).json({ error: "Element not found" });

    res.json({ message: "Element deleted", element: result.rows[0] });
  } catch (err) {
    console.error("Error deleting element:", err);
    res.status(500).json({ error: "Database error" });
  }
});

// Update an element
app.put("/api/elements/:id", async (req, res) => {
  const { id } = req.params;
  const { project_id, name, type, data } = req.body;

  if (!project_id || !name) {
    return res.status(400).json({ error: "project_id and name are required" });
  }

  try {
    const jsonData = typeof data === "string" ? JSON.parse(data) : data;

    const result = await pool.query(
      `UPDATE elements
       SET project_id = $1, name = $2, type = $3, data = $4
       WHERE id = $5
       RETURNING *`,
      [project_id, name, type || null, JSON.stringify(jsonData), id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Element not found" });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error("Error updating element:", err);
    res.status(500).json({ error: "Database error" });
  }
});
