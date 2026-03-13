const express = require("express");
const Note = require("../models/note");
const { verifyToken: auth } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", auth, async (req, res) => {
    const note = await Note.create({
        user: req.user,
        title: req.body.title,
        content: req.body.content
    });
    res.json(note);
});

router.get("/", auth, async (req, res) => {
    const notes = await Note.find({ user: req.user });
    res.json(notes);
});

router.delete("/:id", auth, async (req, res) => {
    const note = await Note.findOne({ _id: req.params.id, user: req.user });
    if (!note) {
        return res.status(403).json({ message: "You do not have permission to delete this note" });
    }
    await Note.findByIdAndDelete(req.params.id);
    res.json({ message: "Note deleted" });
});

module.exports = router;
