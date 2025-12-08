require("dotenv").config();
const express = require("express");
const path = require("path");
const { connectDB } = require("./db/connect");
const cors = require("cors");
// index.js - basic Express template

const app = express();
const PORT = process.env.PORT || 3000;
// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));
app.use(cors());
// Routes
app.get("/", (req, res) => {
  res.json({ message: "Hello from Express" });
});
app.get("/temp", (req, res) => {
  res.json({ message: [1, 6] });
});
// Model
const Reading = require("./models/Reading");
const Machine = require("./models/Machine");
// POST /data - receive sensor reading(s) and store in MongoDB
// Accept either a single object or an array of objects in the request body.
app.post("/data", async (req, res, next) => {
  try {
    const payload = req.body; // no await

    // Basic empty-body check
    if (!payload || (Array.isArray(payload) && payload.length === 0)) {
      return res.status(400).json({ error: "Empty request body" });
    }

    // Helper to validate each reading object
    const validateReading = (obj) => {
      if (!obj.machineId) {
        const err = new Error("machineId is required for each reading");
        err.status = 400;
        throw err;
      }
      // you can add more checks if needed (e.g., temperature/current type)
      return obj;
    };

    let result;

    if (Array.isArray(payload)) {
      // Validate each object
      const normalizedPayload = payload.map(validateReading);

      // Reading.create() WILL trigger pre('save') hooks for each document
      const docs = await Reading.create(normalizedPayload);

      // docs is an array
      result = docs;
      return res.status(201).json({
        inserted: docs.length,
        docs,
      });
    } else {
      // Single object
      validateReading(payload);

      // This will run your pre('save') hook (status, vibration, healthScore)
      const doc = await Reading.create(payload);

      return res.status(201).json({ doc });
    }
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ error: err.message });
    }
    next(err); // pass to global error handler
  }
});
app.post("/machines", async (req, res) => {
  try {
    const machine = await Machine.create(req.body);
    res.status(201).json({ machine });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/data/latest", async (req, res, next) => {
  try {
    const q = parseInt(req.query.limit, 10);
    const limit = Number.isInteger(q) && q > 0 ? q : 1;

    if (limit === 1) {
      const doc = await Reading.findOne()
        .sort({ createdAt: -1, _id: -1 })
        .lean();
      if (!doc) return res.status(404).json({ error: "No data found" });
      // Return raw document (not wrapped)
      return res.json(doc);
    }

    const docs = await Reading.find()
      .sort({ createdAt: -1, _id: -1 })
      .limit(limit)
      .lean();
    if (!docs || docs.length === 0)
      return res.status(404).json({ error: "No data found" });
    // Return raw array
    return res.json(docs);
  } catch (err) {
    next(err);
  }
});
app.post("/machines", async (req, res, next) => {
  try {
    if(req.body=={}){
      return res.status(400).json({ error: "Empty request body" });
    }
    const machine = await Machine.create(req.body);
    res.status(201).json({ machine });
  } catch (err) {
    if (err.status) {
      return res.status(err.status).json({ error: err.message });
    }
    next(err);
  }
});
// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Not Found" });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res
    .status(err.status || 500)
    .json({ error: err.message || "Internal Server Error" });
});

// Start server only after DB connection
async function start() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`Server running at http://localhost:${PORT}/`);
    });
  } catch (err) {
    console.error("Failed to start application:", err);
    process.exit(1);
  }
}

start();
