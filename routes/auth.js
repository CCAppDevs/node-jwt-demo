var express = require("express");
var router = express.Router();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

var users = require("../utils");

require("dotenv").config(); // sets up dotenv to use process.env.KEY
const JWT_SECRET = process.env.JWT_SECRET; // gets the secret from environment variables


router.post("/register", async (req, res) => {
    const { username, password } = req.body; // not the safest

    // make it safer
    if (!username || !password) {
        return res.status(400).json({ error: "username and password required" });
    }

    if (users.find((u) => u.username === username)) {
        return res.status(409).json({ error: "user already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    users.push({ username, passwordHash });

    console.log("user array", users);

    res.status(201).json({ message: "user registered" });
});

// login endpoint
router.post("/login", async (req, res) => {
    const { username, password } = req.body;

    // sanity check
    const user = users.find((u) => u.username === username);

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

    res.json({ token });
});

module.exports = router;