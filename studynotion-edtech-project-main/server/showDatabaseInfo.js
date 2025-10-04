const mongoose = require("mongoose");

// Connect to MongoDB
const connectDB = async () => {
  try {
    const primaryUrl = process.env.MONGODB_URL;
    const fallbackUrl = "mongodb://127.0.0.1:27017/studynotion";

    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    };

    let connectedUrl;
    if (primaryUrl) {
      await mongoose.connect(primaryUrl, options);
      connectedUrl = primaryUrl;
      console.log("Connected to MongoDB (primary)");
    } else {
      await mongoose.connect(fallbackUrl, options);
      connectedUrl = fallbackUrl;
      console.log("Connected to MongoDB (fallback)");
    }
    
    console.log(`Database URL: ${connectedUrl}`);
    console.log(`Database Name: ${mongoose.connection.name}`);
    
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
    process.exit(1);
  }
};

// Run the script
const runScript = async () => {
  await connectDB();
  mongoose.connection.close();
};

runScript();
