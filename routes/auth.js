var express = require("express");
var router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

var users = require("../utils");

var db = require("../data");

require("dotenv").config(); // sets up dotenv to use process.env.KEY
const JWT_SECRET = process.env.JWT_SECRET; // gets the secret from environment variables


router.post("/register", async (req, res) => {
    const { username, password } = req.body; // not the safest

    // make it safer
    if (!username || !password) {
        return res.status(400).json({ error: "username and password required" });
    }

    var user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);

    if (user) {
        return res.status(409).json({ error: "user already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    var result = db.prepare('INSERT INTO users (username, passwordHash) VALUES (?, ?)').run(username, passwordHash);

    res.status(201).json({ message: "user registered" });
});

// login endpoint
router.post("/login", async (req, res) => {
    const { username, password } = req.body;

    // sanity check
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);

    // check if undefined
    if (!user) {
        return res.status(401).json({ error: "invalid credentials user" });
    }

    // check hashed password
    const match = await bcrypt.compare(password, user.passwordHash);

    if (!match) {
        return res.status(401).json({ error: "invalid credentials pass" });
    }

    // issue an access token
    const token = jwt.sign({ username: user.username, taco: "toast" }, JWT_SECRET, { expiresIn: "1h" });

    const result = db.prepare('INSERT INTO user_tokens (user_id, validationHash, token) VALUES (?, ?, ?)').run(user.id, 'taco', token);

    res.json({ token });
});

// profile

module.exports = router;