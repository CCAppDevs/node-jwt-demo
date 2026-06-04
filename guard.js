var express = require("express");

const jwt = require("jsonwebtoken");

require("dotenv").config(); // sets up dotenv to use process.env.KEY
const JWT_SECRET = process.env.JWT_SECRET; // gets the secret from environment variables

var users = require("./utils");

function requireAuth(req, res, next) {
    const header = req.headers.authorization; // "Bearer <TOKEN>"
    const token = header && header.split(" ")[1]; // just the token

    // did we get a token
    if (!token) {
        res.status(401).json({ error: "no token" });
        return;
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

module.exports = requireAuth;