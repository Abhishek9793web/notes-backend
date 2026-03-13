const mongoose = require("mongoose");

const materialSchema = new mongoose.Schema({
    title: { type: String, required: true },
    link: { type: String, required: true }
});

const subjectSchema = new mongoose.Schema({
    name: { type: String, required: true },
    materials: [materialSchema]
});

const batchSchema = new mongoose.Schema({
    name: { type: String, required: true },
    category: { type: String, default: "General" }, // Added category field
    image: { type: String, required: true }, // Logo URL
    subjects: [subjectSchema]
}, { timestamps: true });

module.exports = mongoose.model("Batch", batchSchema);
