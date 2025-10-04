const mongoose = require("mongoose");
require("dotenv").config();

exports.connect = async () => {
    const primaryUrl = process.env.MONGODB_URL;
    const fallbackUrl = "mongodb://127.0.0.1:27017/studynotion";

    const options = {
        useNewUrlParser: true,
        useUnifiedTopology: true,
    };

    const tryConnect = async (url, label) => {
        try {
            await mongoose.connect(url, options);
            console.log(`DB Connected Successfully (${label})`);
            return true;
        } catch (error) {
            console.log(`DB Connection Failed (${label})`);
            console.error(error);
            return false;
        }
    };

    if (primaryUrl) {
        const ok = await tryConnect(primaryUrl, "primary");
        if (ok) return;
        console.log("Attempting fallback local MongoDB connection...");
    }

    const okFallback = await tryConnect(fallbackUrl, "fallback");
    if (!okFallback) {
        process.exit(1);
    }
};