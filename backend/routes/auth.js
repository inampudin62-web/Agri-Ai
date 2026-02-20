const express = require("express");
const router = express.Router();

let users = []; // declare ONLY once

// REGISTER
router.post("/register", (req, res) => {
  const { email, password } = req.body;

  const existingUser = users.find(user => user.email === email);

  if (existingUser) {
    return res.status(400).json({ message: "User already exists" });
  }

  users.push({ email, password });

  console.log("Users:", users);

  res.status(201).json({ message: "Registered successfully" });
});

// LOGIN
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  const user = users.find(user => user.email === email);

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  if (user.password !== password) {
    return res.status(401).json({ message: "Invalid password" });
  }

  res.status(200).json({ message: "Login successful" });
});

module.exports = router;