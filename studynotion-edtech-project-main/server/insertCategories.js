const mongoose = require("mongoose");
const Category = require("./models/Category");

// Connect to MongoDB using the same config as the main app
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

// Default categories to insert
const defaultCategories = [
  {
    name: "Web Development",
    description: "Learn modern web development technologies and frameworks"
  },
  {
    name: "Mobile Development", 
    description: "Build mobile applications for iOS and Android"
  },
  {
    name: "Data Science",
    description: "Analyze data and build machine learning models"
  },
  {
    name: "Programming Languages",
    description: "Master various programming languages"
  },
  {
    name: "Database",
    description: "Learn database design and management"
  },
  {
    name: "DevOps",
    description: "Learn deployment and infrastructure management"
  },
  {
    name: "UI/UX Design",
    description: "Design beautiful and user-friendly interfaces"
  },
  {
    name: "Cybersecurity",
    description: "Learn to protect systems and data from threats"
  },
  {
    name: "Cloud Computing",
    description: "Learn cloud platforms and services"
  },
  {
    name: "Artificial Intelligence",
    description: "Explore AI and machine learning concepts"
  }
];

// Insert categories
const insertCategories = async () => {
  try {
    console.log("Inserting categories...");
    
    // Clear existing categories first
    await Category.deleteMany({});
    console.log("Cleared existing categories");
    
    // Insert new categories
    const categories = await Category.insertMany(defaultCategories);
    console.log(`✅ Successfully inserted ${categories.length} categories`);
    
    // List the created categories
    console.log("\n📋 Created categories:");
    categories.forEach(category => {
      console.log(`- ${category.name}: ${category.description}`);
    });
    
  } catch (error) {
    console.error("Error inserting categories:", error);
  } finally {
    mongoose.connection.close();
    console.log("\nDatabase connection closed");
  }
};

// Run the script
const runScript = async () => {
  await connectDB();
  await insertCategories();
};

runScript();


