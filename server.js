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

// login endpoint
app.post("/login", async (req, res) => {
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

// guard
function requireAuth(req, res, next) {
    const header = req.headers.authorization; // "Bearer <TOKEN>"
    const token = header && header.split(" ")[1]; // just the token

    // did we get a token
    if (!token) {
        res.status(401).json({ error: "no token" });
    }

    // validate the token
    try {
        const payload = jwt.verify(token, JWT_SECRET); // throws if invalid/expired
        req.user = payload;
        next();
    } catch {
        res.status(401).json({ error: "invalid or expired token" });
    }
}

// protected endpoint
app.get("/profile", requireAuth, (req, res) => {
    res.json({ message: `Hello ${req.user.username}, you are authenticated` });
});

app.listen(3000, () => console.log("Running on http://localhost:3000"));