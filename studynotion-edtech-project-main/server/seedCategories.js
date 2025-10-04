const mongoose = require("mongoose");
const Category = require("./models/Category");
require("dotenv").config();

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

// Default categories to seed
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

// Seed categories
const seedCategories = async () => {
  try {
    // Clear existing categories
    await Category.deleteMany({});
    console.log("Cleared existing categories");

    // Insert default categories
    const categories = await Category.insertMany(defaultCategories);
    console.log(`Successfully seeded ${categories.length} categories`);
    
    // List the created categories
    categories.forEach(category => {
      console.log(`- ${category.name}: ${category.description}`);
    });
    
  } catch (error) {
    console.error("Error seeding categories:", error);
  } finally {
    mongoose.connection.close();
  }
};

// Run the seeding
const runSeed = async () => {
  await connectDB();
  await seedCategories();
};

runSeed();
