const express = require("express");
const router = express.Router();
const Quiz = require("../models/Quiz");
const QuizResult = require("../models/QuizResult");
const { verifyAdmin, verifyToken } = require("../middleware/authMiddleware");

// --- ADMIN ROUTES ---

// GET /quizzes/admin - List all quizzes
router.get("/admin", verifyAdmin, async (req, res) => {
    try {
        const quizzes = await Quiz.find().sort({ createdAt: -1 });
        res.json(quizzes);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// POST /quizzes - Create quiz
router.post("/", verifyAdmin, async (req, res) => {
    try {
        const quiz = await Quiz.create(req.body);
        res.status(201).json(quiz);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// PUT /quizzes/:id - Update quiz
router.put("/:id", verifyAdmin, async (req, res) => {
    try {
        const quiz = await Quiz.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(quiz);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// DELETE /quizzes/:id - Delete quiz
router.delete("/:id", verifyAdmin, async (req, res) => {
    try {
        await Quiz.findByIdAndDelete(req.params.id);
        await QuizResult.deleteMany({ quiz: req.params.id });
        res.json({ message: "Quiz deleted" });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// --- STUDENT ROUTES ---

// GET /quizzes - List available quizzes for students
router.get("/", verifyToken, async (req, res) => {
    try {
        const quizzes = await Quiz.find().select("-questions.correctOptionIndex").sort({ createdAt: -1 });
        res.json(quizzes);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// GET /quizzes/:id - Get quiz details (with questions for taking)
router.get("/:id", verifyToken, async (req, res) => {
    try {
        const quiz = await Quiz.findById(req.params.id).select("-questions.correctOptionIndex");
        if (!quiz) return res.status(404).json({ message: "Quiz not found" });
        res.json(quiz);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

// POST /quizzes/:id/submit - Submit quiz attempt
router.post("/:id/submit", verifyToken, async (req, res) => {
    try {
        const { answers } = req.body; // Array of option indices
        const quiz = await Quiz.findById(req.params.id);
        if (!quiz) return res.status(404).json({ message: "Quiz not found" });

        let score = 0;
        quiz.questions.forEach((q, index) => {
            if (answers[index] === q.correctOptionIndex) {
                score++;
            }
        });

        const result = await QuizResult.create({
            quiz: quiz._id,
            student: req.user,
            score,
            totalQuestions: quiz.questions.length
        });

        res.status(201).json(result);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// GET /quizzes/:id/leaderboard - Get quiz leaderboard
router.get("/:id/leaderboard", verifyToken, async (req, res) => {
    try {
        const leaderboard = await QuizResult.find({ quiz: req.params.id })
            .populate("student", "name")
            .sort({ score: -1, completedAt: 1 })
            .limit(10);
        res.json(leaderboard);
    } catch (error) {
        res.status(500).json({ message: "Server error" });
    }
});

module.exports = router;
