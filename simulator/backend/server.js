const express = require("express");
const cors = require("cors");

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
