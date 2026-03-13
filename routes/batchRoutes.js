const express = require("express");
const jwt = require("jsonwebtoken");
const fs = require("fs").promises;
const path = require("path");
const User = require("../models/user");
const Batch = require("../models/Batch");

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

// GET /batches - List all batches
router.get("/", async (req, res) => {
    try {
        const batches = await Batch.find().sort({ createdAt: -1 });
        res.json(batches);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// POST /batches - Create a new batch
router.post("/", verifyAdmin, async (req, res) => {
    try {
        const { name, image, category } = req.body;
        if (!name || !image) return res.status(400).json({ message: "Name and Image URL are required" });

        const batch = await Batch.create({
            name,
            image,
            category: category || "General",
            subjects: []
        });
        res.status(201).json(batch);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// Helper function to safely delete a file
const deleteLocalFile = async (url) => {
    try {
        if (!url || !url.includes('/uploads/')) return;

        // Extract just the filename from the URL, e.g. /uploads/file-123.pdf
        const urlParts = url.split('/uploads/');
        const filename = urlParts[urlParts.length - 1];
        if (!filename) return;

        // Determine the absolute path
        const filePath = path.join(__dirname, '..', 'uploads', filename);

        // Check if file exists and delete
        try {
            await fs.access(filePath);
            await fs.unlink(filePath);
            console.log('Successfully deleted orphaned file:', filename);
        } catch (err) {
            // Ignore if file doesn't exist
            if (err.code !== 'ENOENT') {
                console.error('Error deleting file:', filename, err);
            }
        }
    } catch (error) {
        console.error('Error in deleteLocalFile wrapper:', error);
    }
};

// PUT /batches/:id - Update batch (Add subjects/materials)
router.put("/:id", verifyAdmin, async (req, res) => {
    try {
        const { name, image, subjects } = req.body;

        // If subjects are being updated, we need to check for deleted materials
        if (subjects) {
            const oldBatch = await Batch.findById(req.params.id);
            if (oldBatch) {
                // Collect existing material links
                const newLinks = new Set();
                subjects.forEach(sub => {
                    sub.materials.forEach(mat => {
                        if (mat.link) newLinks.add(mat.link);
                    });
                });

                // Find old materials that are no longer in the new array
                oldBatch.subjects.forEach(sub => {
                    sub.materials.forEach(mat => {
                        if (mat.link && !newLinks.has(mat.link)) {
                            // This material was deleted. Clean up local file.
                            deleteLocalFile(mat.link);
                        }
                    });
                });
            }
        }

        // Build update object dynamically
        const updateData = {};
        if (name) updateData.name = name;
        if (image) updateData.image = image;
        if (req.body.category) updateData.category = req.body.category;
        if (subjects) updateData.subjects = subjects;

        const batch = await Batch.findByIdAndUpdate(
            req.params.id,
            updateData,
            { returnDocument: 'after' }
        );
        res.json(batch);
    } catch (error) {
        console.error("PUT /batches error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

// DELETE /batches/:id - Delete batch
router.delete("/:id", verifyAdmin, async (req, res) => {
    try {
        const batch = await Batch.findById(req.params.id);
        if (!batch) return res.status(404).json({ message: "Batch not found" });

        // Clean up all physical files associated with this batch
        batch.subjects.forEach(sub => {
            sub.materials.forEach(mat => {
                if (mat.link) {
                    deleteLocalFile(mat.link);
                }
            });
        });

        await Batch.findByIdAndDelete(req.params.id);
        res.json({ message: "Batch deleted" });
    } catch (error) {
        console.error("DELETE /batches error:", error);
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
