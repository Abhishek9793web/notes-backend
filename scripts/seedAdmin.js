require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/user");
const connectDB = require("../config/db");

const seedAdmin = async () => {
    await connectDB();

    const email = "admin@notesapp.com";
    const password = "secureAdminPassword123!";
    const adminSecret = process.env.ADMIN_SECRET;

    if (!adminSecret) {
        console.error("❌ ADMIN_SECRET is missing in .env");
        process.exit(1);
    }

    try {
        const existingAdmin = await User.findOne({ email });
        if (existingAdmin) {
            if (existingAdmin.role !== "admin") {
                console.log("⚠️ Admin exists but has wrong role. Updating...");
                existingAdmin.role = "admin";
                await existingAdmin.save();
                console.log("✅ Admin role updated.");
            } else {
                console.log("⚠️ Admin already exists and is valid.");
            }
            process.exit(0);
        }

        const hashed = await bcrypt.hash(password, 10);
        await User.create({
            name: "System Admin",
            email,
            password: hashed,
            role: "admin"
        });

        console.log(`✅ Admin created successfully!`);
        console.log(`Email: ${email}`);
        console.log(`Password: ${password}`);
    } catch (error) {
        console.error("❌ Error seeding admin:", error);
    } finally {
        mongoose.disconnect();
    }
};

seedAdmin();
