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

// Check courses
const checkCourses = async () => {
  try {
    console.log("\n🔍 Checking Courses in Database...\n");
    
    // Get all courses
    const courses = await Course.find({}).populate('category');
    
    console.log(`📊 Total Courses: ${courses.length}\n`);
    
    if (courses.length === 0) {
      console.log("❌ No courses found in the database!");
      console.log("\n💡 You need to:");
      console.log("   1. Login to your application as an Instructor");
      console.log("   2. Create courses from the dashboard");
      console.log("   3. Assign them to categories");
      console.log("   4. Publish them (status: 'Published')");
    } else {
      console.log("📋 Course Details:\n");
      courses.forEach((course, index) => {
        console.log(`${index + 1}. ${course.courseName || 'Unnamed Course'}`);
        console.log(`   - ID: ${course._id}`);
        console.log(`   - Category: ${course.category?.name || 'No category'}`);
        console.log(`   - Status: ${course.status || 'Unknown'}`);
        console.log(`   - Instructor ID: ${course.instructor || 'Unknown'}`);
        console.log(`   - Price: ₹${course.price || 0}`);
        console.log(`   - Students Enrolled: ${course.studentsEnrolled?.length || 0}`);
        console.log("");
      });
      
      // Check categories with courses
      console.log("\n📂 Categories with Courses:\n");
      const categories = await Category.find({}).populate('courses');
      
      categories.forEach(cat => {
        if (cat.courses && cat.courses.length > 0) {
          console.log(`✅ ${cat.name}: ${cat.courses.length} course(s)`);
        } else {
          console.log(`⚠️  ${cat.name}: 0 courses`);
        }
      });
      
      // Check for orphaned courses (courses not in any category)
      const orphanedCourses = courses.filter(course => !course.category);
      if (orphanedCourses.length > 0) {
        console.log(`\n⚠️  Found ${orphanedCourses.length} orphaned course(s) (not linked to any category):`);
        orphanedCourses.forEach(course => {
          console.log(`   - ${course.courseName} (ID: ${course._id})`);
        });
      }
    }
    
  } catch (error) {
    console.error("Error checking courses:", error);
  } finally {
    mongoose.connection.close();
    console.log("\n✅ Database connection closed");
  }
};

// Run the script
const runScript = async () => {
  await connectDB();
  await checkCourses();
};

runScript();
