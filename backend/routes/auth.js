const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const users = require("../models/user");

const router = express.Router();
const SECRET = "agri_ai_secret_key";

// REGISTER
router.post("/register", async (req, res) => {
    const { name, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 10);

    users.push({
        id: Date.now(),
        name,
        email,
        password: hashedPassword
    });

    res.json({ message: "Farmer registered successfully" });
});

// LOGIN
router.post("/login", async (req, res) => {
    const { email, password } = req.body;

    const user = users.find(u => u.email === email);
    if (!user) return res.status(400).json({ message: "User not found" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Invalid password" });

    const token = jwt.sign({ id: user.id }, SECRET, { expiresIn: "1h" });

    res.json({ token, name: user.name });
});

module.exports = router;
