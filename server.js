const express = require("express");
const app = express();
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const users = require("./utils");

var authGuard = require("./guard");

require("dotenv").config(); // sets up dotenv to use process.env.KEY
const JWT_SECRET = process.env.JWT_SECRET; // gets the secret from environment variables

var authRoute = require("./routes/auth");
var apiRouter = require("./routes/api");

app.use(express.json()); // parse json request bodies

app.get("/", (req, res) => {
    res.send("auth demo running");
});

// protected endpoint
app.get("/profile", authGuard, (req, res) => {
    res.json({ message: `Hello ${req.user.username}, you are authenticated` });
});

app.use("/auth", authRoute);
app.use("/api", authGuard, apiRouter);

app.listen(3000, () => console.log("Running on http://localhost:3000"));