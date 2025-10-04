const mongoose = require("mongoose");
const Course = require("./models/Course");
const Category = require("./models/Category");
const database = require("./config/database");

async function checkRealDatabase() {
  try {
    await database.connect();
    
    console.log("\n🔍 Checking REAL Database (the one backend uses)...\n");
    console.log(`Database: ${mongoose.connection.name}\n`);
    
    // Get all courses
    const allCourses = await Course.find({}).populate('category');
    console.log(`📚 Total Courses: ${allCourses.length}\n`);
    
    if (allCourses.length === 0) {
      console.log("❌ No courses found in the database!\n");
      console.log("This means:");
      console.log("   - Either you haven't created any courses yet");
      console.log("   - Or the courses were created in a different database\n");
      console.log("💡 Solution:");
      console.log("   1. Login to your app as an Instructor");
      console.log("   2. Create a new course");
      console.log("   3. Assign it to a category (e.g., Web Development)");
      console.log("   4. Publish the course");
      console.log("   5. Then check the catalog page\n");
    } else {
      console.log("📋 Courses in database:\n");
      allCourses.forEach((course, index) => {
        console.log(`${index + 1}. ${course.courseName || 'Unnamed'}`);
        console.log(`   ID: ${course._id}`);
        console.log(`   Category: ${course.category?.name || 'No category'}`);
        console.log(`   Status: ${course.status || 'Unknown'}`);
        console.log(`   Price: ₹${course.price || 0}`);
        console.log(`   Instructor ID: ${course.instructor}`);
        console.log("");
      });
      
      // Show categories with courses
      console.log("📂 Categories with courses:\n");
      const categories = await Category.find({}).populate('courses');
      categories.forEach(cat => {
        if (cat.courses && cat.courses.length > 0) {
          console.log(`✅ ${cat.name}: ${cat.courses.length} course(s)`);
          cat.courses.forEach(c => {
            console.log(`   - ${c.courseName} (${c.status})`);
          });
        }
      });
    }
    
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await mongoose.connection.close();
    console.log("\n✅ Database connection closed");
    process.exit(0);
  }
}

checkRealDatabase();
