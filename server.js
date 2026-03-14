require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const noteRoutes = require("./routes/noteRoutes");

connectDB();

const app = express();

app.use(cors());
app.use(express.json());

// Serve static files from the uploads directory
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use("/api/auth", authRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/batches", require("./routes/batchRoutes"));
app.use("/api/upload", require("./routes/uploadRoutes"));
app.use("/api/resources", require("./routes/resourceRoutes"));
app.use("/api/quizzes", require("./routes/quizRoutes"));

app.listen(5000, () => console.log("🚀 Server running on port 5000"));
