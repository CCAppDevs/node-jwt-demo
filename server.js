const express = require("express");
const app = express();

require("dotenv").config(); // sets up dotenv to use process.env.KEY

const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const users = []; // fake database

const JWT_SECRET = process.env.JWT_SECRET; // gets the secret from environment variables


app.use(express.json()); // parse json request bodies

app.get("/", (req, res) => {
    res.send("auth demo running");
});

app.post("/register", async (req, res) => {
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

app.listen(3000, () => console.log("Running on http://localhost:3000"));