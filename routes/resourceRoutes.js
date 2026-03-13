const express = require("express");
const router = express.Router();
const QuickResource = require("../models/QuickResource");
const { verifyAdmin } = require("../middleware/authMiddleware");

// GET /resources - Get all resources
router.get("/", async (req, res) => {
    try {
        const resources = await QuickResource.find().sort({ order: 1 });
        res.json(resources);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// POST /resources - Create a resource (Admin)
router.post("/", verifyAdmin, async (req, res) => {
    try {
        const resource = await QuickResource.create(req.body);
        res.status(201).json(resource);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// PUT /resources/:id - Update resource (Admin)
router.put("/:id", verifyAdmin, async (req, res) => {
    try {
        const resource = await QuickResource.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(resource);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE /resources/:id - Delete resource (Admin)
router.delete("/:id", verifyAdmin, async (req, res) => {
    try {
        await QuickResource.findByIdAndDelete(req.params.id);
        res.json({ message: "Resource deleted" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;
