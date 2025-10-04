const mongoose = require("mongoose");
const Category = require("./models/Category");

// Connect to MongoDB
const connectDB = async () => {
  try {
    const primaryUrl = process.env.MONGODB_URL;
    const fallbackUrl = "mongodb://127.0.0.1:27017/studynotion";

    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    };

    if (primaryUrl) {
      await mongoose.connect(primaryUrl, options);
      console.log("Connected to MongoDB (primary)");
    } else {
      await mongoose.connect(fallbackUrl, options);
      console.log("Connected to MongoDB (fallback)");
    }
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
    process.exit(1);
  }
};

// List all categories
const listAllCategories = async () => {
  try {
    console.log("\n📂 ALL Categories in Database:\n");
    
    const allCategories = await Category.find({});
    console.log(`Total: ${allCategories.length}\n`);
    
    allCategories.forEach((cat, index) => {
      console.log(`${index + 1}. ${cat.name}`);
      console.log(`   ID: ${cat._id}`);
      console.log(`   Courses: ${cat.courses.length}`);
      console.log(`   Created: ${cat._id.getTimestamp()}`);
      console.log("");
    });
    
  } catch (error) {
    console.error("Error listing categories:", error);
  } finally {
    mongoose.connection.close();
    console.log("✅ Database connection closed");
  }
};

// Run the script
const runScript = async () => {
  await connectDB();
  await listAllCategories();
};

runScript();
