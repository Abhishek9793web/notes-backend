const mongoose = require("mongoose");

const quickResourceSchema = new mongoose.Schema({
    title: { type: String, required: true },
    subtitle: { type: String, required: true },
    icon: { type: String, default: "paperclip" },
    color: { type: String, default: "#6366f1" },
    link: { type: String, required: true },
    order: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model("QuickResource", quickResourceSchema);
