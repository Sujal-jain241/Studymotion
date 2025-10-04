const mongoose = require("mongoose");
const Course = require("./models/Course");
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

// Debug catalog
const debugCatalog = async () => {
  try {
    console.log("\n🔍 Debugging Catalog Data...\n");
    
    // Get Web Development category
    const webDevCat = await Category.findOne({ name: "Web Development" });
    console.log("Web Development Category:");
    console.log(`   ID: ${webDevCat._id}`);
    console.log(`   Courses array: ${JSON.stringify(webDevCat.courses)}`);
    console.log(`   Courses count: ${webDevCat.courses.length}\n`);
    
    // Get all courses
    const allCourses = await Course.find({});
    console.log(`Total Courses: ${allCourses.length}\n`);
    
    allCourses.forEach(course => {
      console.log(`Course: ${course.courseName}`);
      console.log(`   ID: ${course._id}`);
      console.log(`   Category ID: ${course.category}`);
      console.log(`   Match: ${course.category?.toString() === webDevCat._id.toString() ? '✅' : '❌'}`);
      console.log("");
    });
    
    // Now test the actual query that the API uses (without instructor populate)
    console.log("🧪 Testing API Query:\n");
    const selectedCategory = await Category.findById(webDevCat._id)
      .populate("courses")
      .exec();
    
    console.log(`Query Result:`);
    console.log(`   Category: ${selectedCategory.name}`);
    console.log(`   Courses populated: ${selectedCategory.courses.length}`);
    
    if (selectedCategory.courses.length > 0) {
      console.log(`\n   ✅ SUCCESS! Courses are being populated correctly!`);
      selectedCategory.courses.forEach((course, index) => {
        console.log(`      ${index + 1}. ${course.courseName} (${course.status})`);
      });
    } else {
      console.log(`\n   ❌ PROBLEM: Courses array is empty after populate`);
      console.log(`   This means the courses in the category.courses array don't exist or have issues`);
    }
    
  } catch (error) {
    console.error("Error debugging:", error);
  } finally {
    mongoose.connection.close();
    console.log("\n✅ Database connection closed");
  }
};

// Run the script
const runScript = async () => {
  await connectDB();
  await debugCatalog();
};

runScript();
