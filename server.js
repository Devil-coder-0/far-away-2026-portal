const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const fs = require('fs-extra');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'submissions.json');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Ensure data file exists
fs.ensureFileSync(DATA_FILE);
if (fs.readFileSync(DATA_FILE, 'utf8') === '') {
    fs.writeJsonSync(DATA_FILE, []);
}

// API ROUTES

/**
 * Submit Registration
 */
app.post('/api/register', async (req, res) => {
    try {
        const registrations = await fs.readJson(DATA_FILE);
        const regId = 'FA26-' + Math.random().toString(36).substr(2, 6).toUpperCase();

        const newEntry = {
            id: regId,
            submittedAt: new Date().toISOString(),
            ...req.body
        };

        registrations.push(newEntry);
        await fs.writeJson(DATA_FILE, registrations, { spaces: 2 });

        res.status(201).json({
            success: true,
            message: 'Registration successful!',
            id: regId
        });
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ success: false, message: 'Server error.' });
    }
});

/**
 * Admin Login
 */
app.post('/api/admin/login', (req, res) => {
    const { username, password } = req.body;
    if (username === 'admin' && password === 'faraway2026') {
        res.json({ success: true, token: 'demo-token' });
    } else {
        res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
});

/**
 * Get All Submissions
 */
app.get('/api/submissions', async (req, res) => {
    try {
        const registrations = await fs.readJson(DATA_FILE);
        res.json(registrations);
    } catch (error) {
        res.status(500).json({ success: false, message: 'Error fetching data' });
    }
});

/**
 * Delete Submission
 */
app.delete('/api/submissions/:id', async (req, res) => {
    try {
        let registrations = await fs.readJson(DATA_FILE);
        registrations = registrations.filter(r => r.id !== req.params.id);
        await fs.writeJson(DATA_FILE, registrations, { spaces: 2 });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ success: false });
    }
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
