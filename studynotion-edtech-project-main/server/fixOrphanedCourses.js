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

// Fix orphaned courses
const fixOrphanedCourses = async () => {
  try {
    console.log("\n🔧 Fixing Orphaned Courses...\n");
    
    // Get all courses
    const allCourses = await Course.find({}).populate('category');
    
    // Filter orphaned courses (those without a valid category)
    const orphanedCourses = allCourses.filter(course => !course.category);
    
    console.log(`Found ${orphanedCourses.length} orphaned course(s)\n`);
    
    if (orphanedCourses.length === 0) {
      console.log("✅ No orphaned courses found. All courses are properly linked!");
      return;
    }
    nstudynotion-edtech-project-main
    // Get Web Development category (since both courses are named "Web Development")
    const webDevCategory = await Category.findOne({ name: "Web Development" });
    
    if (!webDevCategory) {
      console.log("❌ Web Development category not found!");
      console.log("   Please run insertCategories.js first");
      return;
    }
    
    console.log(`Found category: ${webDevCategory.name} (ID: ${webDevCategory._id})\n`);
    
    // Fix each orphaned course
    for (const course of orphanedCourses) {
      console.log(`Fixing: ${course.courseName} (ID: ${course._id})`);
      
      // Update the course with the category
      await Course.findByIdAndUpdate(
        course._id,
        { category: webDevCategory._id },
        { new: true }
      );
      
      // Add the course to the category's courses array if not already there
      if (!webDevCategory.courses.includes(course._id)) {
        await Category.findByIdAndUpdate(
          webDevCategory._id,
          { $push: { courses: course._id } },
          { new: true }
        );
      }
      
      console.log(`   ✅ Linked to ${webDevCategory.name} category`);
    }
    
    console.log(`\n✅ Successfully fixed ${orphanedCourses.length} orphaned course(s)!`);
    
    // Verify the fix
    console.log("\n📊 Verification:\n");
    const updatedCategory = await Category.findById(webDevCategory._id).populate('courses');
    console.log(`${updatedCategory.name} now has ${updatedCategory.courses.length} course(s):`);
    updatedCategory.courses.forEach((course, index) => {
      console.log(`   ${index + 1}. ${course.courseName} (Status: ${course.status})`);
    });
    
  } catch (error) {
    console.error("Error fixing orphaned courses:", error);
  } finally {
    mongoose.connection.close();
    console.log("\n✅ Database connection closed");
  }
};

// Run the script
const runScript = async () => {
  await connectDB();
  await fixOrphanedCourses();
};

runScript();
