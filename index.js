require('dotenv').config();
const express = require('express');
const path = require('path');
const { connectDB } = require('./db/connect');

// index.js - basic Express template

const app = express();
const PORT = process.env.PORT || 3000;
// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));

// Routes
app.get('/', (req, res) => {
    res.json({ message: 'Hello from Express' });
});

// Model
const Reading = require('./models/Reading');

// POST /data - receive sensor reading(s) and store in MongoDB
// Accept either a single object or an array of objects in the request body.
app.post('/data', async (req, res, next) => {
    try {
        const payload =await req.body;

        if (!payload) return res.status(400).json({ error: 'Empty request body' });

        // If array, insertMany; otherwise create single document
        let result;
        if (Array.isArray(payload)) {
            result = await Reading.insertMany(payload);
            return res.status(201).json({ inserted: result.length, docs: result });
        } else {
            const doc = new Reading(payload);
            result = await doc.save();
            return res.status(201).json({ doc: result });
        }
    } catch (err) {
        // Pass to error handler
        next(err);
    }
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Not Found' });
});

// Error handler
app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ error: err.message || 'Internal Server Error' });
});

// Start server only after DB connection
async function start() {
    try {
        await connectDB();
        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}/`);
        });
    } catch (err) {
        console.error('Failed to start application:', err);
        process.exit(1);
    }
}

start();