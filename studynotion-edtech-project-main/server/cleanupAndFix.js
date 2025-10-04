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

// Cleanup and fix
const cleanupAndFix = async () => {
  try {
    console.log("\n🔧 Cleaning up and fixing database...\n");
    
    // Get all categories
    const allCategories = await Category.find({});
    console.log(`Found ${allCategories.length} total categories\n`);
    
    // Group categories by name
    const categoryGroups = {};
    allCategories.forEach(cat => {
      if (!categoryGroups[cat.name]) {
        categoryGroups[cat.name] = [];
      }
      categoryGroups[cat.name].push(cat);
    });
    
    // Find duplicates
    console.log("📋 Category Analysis:\n");
    for (const [name, cats] of Object.entries(categoryGroups)) {
      if (cats.length > 1) {
        console.log(`⚠️  "${name}" has ${cats.length} duplicates:`);
        cats.forEach(cat => {
          console.log(`   - ID: ${cat._id}, Courses: ${cat.courses.length}`);
        });
      } else {
        console.log(`✅ "${name}": 1 category, ${cats[0].courses.length} courses`);
      }
    }
    
    console.log("\n🔧 Consolidating categories...\n");
    
    // For each category name, keep the one with courses, delete others
    for (const [name, cats] of Object.entries(categoryGroups)) {
      if (cats.length > 1) {
        // Find the category with courses
        const catWithCourses = cats.find(cat => cat.courses.length > 0);
        const keepCategory = catWithCourses || cats[0]; // Keep first if none have courses
        
        console.log(`Processing "${name}":`);
        console.log(`   Keeping: ${keepCategory._id} (${keepCategory.courses.length} courses)`);
        
        // Delete other duplicates
        for (const cat of cats) {
          if (cat._id.toString() !== keepCategory._id.toString()) {
            await Category.findByIdAndDelete(cat._id);
            console.log(`   Deleted: ${cat._id}`);
          }
        }
        
        // Update all courses that reference deleted categories
        const deletedIds = cats
          .filter(cat => cat._id.toString() !== keepCategory._id.toString())
          .map(cat => cat._id);
        
        if (deletedIds.length > 0) {
          const result = await Course.updateMany(
            { category: { $in: deletedIds } },
            { category: keepCategory._id }
          );
          console.log(`   Updated ${result.modifiedCount} courses to reference kept category`);
        }
      }
    }
    
    console.log("\n✅ Cleanup complete!\n");
    
    // Final verification
    console.log("📊 Final Status:\n");
    const finalCategories = await Category.find({}).populate('courses');
    finalCategories.forEach(cat => {
      if (cat.courses && cat.courses.length > 0) {
        console.log(`✅ ${cat.name}: ${cat.courses.length} course(s)`);
        cat.courses.forEach(course => {
          console.log(`   - ${course.courseName} (${course.status})`);
        });
      } else {
        console.log(`⚠️  ${cat.name}: 0 courses`);
      }
    });
    
  } catch (error) {
    console.error("Error during cleanup:", error);
  } finally {
    mongoose.connection.close();
    console.log("\n✅ Database connection closed");
  }
};

// Run the script
const runScript = async () => {
  await connectDB();
  await cleanupAndFix();
};

runScript();
