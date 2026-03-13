const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/user");
const Note = require("../models/note"); // Assuming Note model exists

const router = express.Router();

// Middleware to verify Admin
const verifyAdmin = async (req, res, next) => {
    try {
        const token = req.headers.authorization?.split(" ")[1];
        if (!token) return res.status(401).json({ message: "Unauthorized" });

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);

        if (!user || user.role !== "admin") {
            return res.status(403).json({ message: "Access denied. Admins only." });
        }

        req.user = user;
        next();
    } catch (error) {
        res.status(401).json({ message: "Invalid token" });
    }
};

// GET /stats
router.get("/stats", verifyAdmin, async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalNotes = await Note.countDocuments();

        // Active in last 24h? For now, let's just count users created in last 24h as a proxy or stick to total.
        // Or if we had a lastLogin field. Let's keep it simple for now.
        // We can just return total active users as total users for now or random number for "active now" simulation if requested, 
        // but let's stick to real data where possible.
        // Let's just return these 2 stats and maybe a "Recent Joiners" count.

        const recentUsers = await User.countDocuments({
            createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) }
        });

        res.json({
            totalUsers,
            totalNotes,
            recentUsers
        });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// GET /users
router.get("/users", verifyAdmin, async (req, res) => {
    try {
        const users = await User.find({}, "-password").sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// DELETE /users/:id
router.delete("/users/:id", verifyAdmin, async (req, res) => {
    try {
        const { id } = req.params;
        console.log(`Admin deleting user: ${id}`);
        const deletedUser = await User.findByIdAndDelete(id);
        if (!deletedUser) {
            console.log("User not found during delete");
            return res.status(404).json({ message: "User not found" });
        }
        await Note.deleteMany({ user: id });
        res.json({ message: "User deleted" });
    } catch (error) {
        console.error("Delete User Error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// --- Notes Management ---

// GET /notes - List all notes with user info
router.get("/notes", verifyAdmin, async (req, res) => {
    try {
        const notes = await Note.find().populate("user", "name email").sort({ createdAt: -1 });
        res.json(notes);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// POST /notes - Create a note (Admin)
router.post("/notes", verifyAdmin, async (req, res) => {
    try {
        const { title, content } = req.body;
        // Admin creates note for themselves for now, or we could add a "target user" field later
        const note = await Note.create({
            user: req.user._id,
            title,
            content
        });
        // Populate user info for frontend consistency
        await note.populate("user", "name email");
        res.status(201).json(note);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// PUT /notes/:id - Update any note
router.put("/notes/:id", verifyAdmin, async (req, res) => {
    try {
        const { title, content } = req.body;
        const note = await Note.findByIdAndUpdate(
            req.params.id,
            { title, content },
            { returnDocument: 'after' }
        ).populate("user", "name email");
        res.json(note);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// DELETE /notes/:id - Delete any note
router.delete("/notes/:id", verifyAdmin, async (req, res) => {
    try {
        await Note.findByIdAndDelete(req.params.id);
        res.json({ message: "Note deleted" });
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
