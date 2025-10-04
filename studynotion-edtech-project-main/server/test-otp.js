// Test script for OTP functionality
const mongoose = require("mongoose");
const OTP = require("./models/OTP");
const otpGenerator = require("otp-generator");
require("dotenv").config();

async function testOTP() {
    try {
        // Connect to database
        await mongoose.connect(process.env.MONGODB_URL || "mongodb://127.0.0.1:27017/studynotion");
        console.log("Connected to database");

        // Generate test OTP
        const testEmail = "test@example.com";
        const otp = otpGenerator.generate(6, {
            upperCaseAlphabets: false,
            lowerCaseAlphabets: false,
            specialChars: false,
        });

        console.log(`Generated OTP: ${otp} for email: ${testEmail}`);

        // Save OTP to database
        const otpDoc = await OTP.create({ email: testEmail, otp });
        console.log("OTP saved to database:", otpDoc);

        // Verify OTP
        const foundOTP = await OTP.findOne({ email: testEmail }).sort({ createdAt: -1 });
        console.log("Found OTP:", foundOTP);

        if (foundOTP && foundOTP.otp === otp) {
            console.log("✅ OTP verification successful!");
        } else {
            console.log("❌ OTP verification failed!");
        }

        // Clean up
        await OTP.deleteMany({ email: testEmail });
        console.log("Test data cleaned up");

    } catch (error) {
        console.error("Test failed:", error);
    } finally {
        await mongoose.disconnect();
        console.log("Disconnected from database");
    }
}

testOTP();

