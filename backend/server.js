const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the frontend directory
const frontendPath = path.join(__dirname, '../frontend');
app.use(express.static(frontendPath));

// MySQL Connection
const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME
});

db.connect((err) => {
    if (err) {
        console.error('Error connecting to MySQL:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// Authentication Middleware
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) return res.status(401).json({ error: 'Access denied' });

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token' });
        req.user = user;
        next();
    });
};

// Auth Routes

// Register
app.post('/api/auth/register', async (req, res) => {
    const { username, password } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const query = 'INSERT INTO users (username, password) VALUES (?, ?)';
        db.query(query, [username, hashedPassword], (err, result) => {
            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(400).json({ error: 'Username already exists' });
                }
                return res.status(500).json({ error: err.message });
            }
            res.status(201).json({ message: 'User registered successfully' });
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Login
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    const query = 'SELECT * FROM users WHERE username = ?';
    db.query(query, [username], async (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        if (results.length === 0) return res.status(400).json({ error: 'User not found' });

        const user = results[0];
        const validPassword = await bcrypt.compare(password, user.password);
        if (!validPassword) return res.status(400).json({ error: 'Invalid password' });

        const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: '24h' });
        res.json({ token, username: user.username });
    });
});

// CRUD Operations (Protected)

// 1. Create - Add a new To-Do
app.post('/api/todos', authenticateToken, (req, res) => {
    const { title, description } = req.body;
    const query = 'INSERT INTO todos (user_id, title, description) VALUES (?, ?, ?)';
    db.query(query, [req.user.id, title, description], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.status(201).json({ id: result.insertId, title, description, completed: false });
    });
});

// 2. Read - Get all To-Dos for the logged-in user
app.get('/api/todos', authenticateToken, (req, res) => {
    const query = 'SELECT * FROM todos WHERE user_id = ? ORDER BY created_at DESC';
    db.query(query, [req.user.id], (err, results) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(results);
    });
});

// 3. Update
app.put('/api/todos/:id', authenticateToken, (req, res) => {
    const { id } = req.params;
    const { title, description, completed } = req.body;
    const query = 'UPDATE todos SET title = ?, description = ?, completed = ? WHERE id = ? AND user_id = ?';
    db.query(query, [title, description, completed, id, req.user.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Todo updated successfully' });
    });
});

// 4. Delete
app.delete('/api/todos/:id', authenticateToken, (req, res) => {
    const { id } = req.params;
    const query = 'DELETE FROM todos WHERE id = ? AND user_id = ?';
    db.query(query, [id, req.user.id], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ message: 'Todo deleted successfully' });
    });
});

// Explicit route for the homepage to prevent 403 errors
app.get('/', (req, res) => {
    res.sendFile(path.join(frontendPath, 'index.html'));
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
