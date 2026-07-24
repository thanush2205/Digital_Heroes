const express = require('express');
const cors = require('cors');
const path = require('path');
const { auditUrl } = require('./lib/auditor');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/audit', async (req, res) => {
    const { url } = req.body;
    
    if (!url) {
        return res.status(400).json({ error: 'URL is required.' });
    }

    try {
        const report = await auditUrl(url);
        return res.json(report);
    } catch (error) {
        // Return 400 for bad input/fetch errors to simplify
        return res.status(400).json({ error: error.message });
    }
});

// Fallback to index.html for unknown routes (SPA like behavior)
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Only start the server if this file is run directly (not in tests)
if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`);
    });
}

module.exports = app;
