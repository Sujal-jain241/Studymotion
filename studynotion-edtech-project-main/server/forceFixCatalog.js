const mongoose = require("mongoose");
const Course = require("./models/Course");
const Category = require("./models/Category");
const database = require("./config/database");

async function forceFixCatalog() {
  try {
    await database.connect();
    
    console.log("\n🔧 Force Fixing Catalog Data...\n");
    
    // Get all categories
    const categories = await Category.find({});
    console.log(`📂 Available Categories: ${categories.length}\n`);
    
    // Get Web Development category
    const webDevCategory = categories.find(cat => cat.name === "Web Development");
    
    if (!webDevCategory) {
      console.log("❌ Web Development category not found!");
      return;
    }
    
    console.log(`🎯 Target Category: ${webDevCategory.name}`);
    console.log(`   ID: ${webDevCategory._id}\n`);
    
    // Get all courses
    const allCourses = await Course.find({});
    console.log(`📚 Total Courses: ${allCourses.length}\n`);
    
    for (const course of allCourses) {
      console.log(`Processing: ${course.courseName}`);
      console.log(`  Old Category ID: ${course.category}`);
      
      // Check if the category exists
      const categoryExists = await Category.findById(course.category);
      
      if (!categoryExists) {
        console.log(`  ⚠️ Category doesn't exist! Updating...`);
        
        // Force update the course
        await Course.findByIdAndUpdate(
          course._id,
          { category: webDevCategory._id },
          { new: true }
        );
        
        // Add course to category's courses array if not already there
        if (!webDevCategory.courses.some(c => c.toString() === course._id.toString())) {
          webDevCategory.courses.push(course._id);
          await webDevCategory.save();
        }
        
        console.log(`  ✅ Updated to: ${webDevCategory._id}`);
      } else {
        console.log(`  ✅ Category exists: ${categoryExists.name}`);
        
        // Still add to Web Development if not there
        if (categoryExists.name !== "Web Development") {
          console.log(`  🔄 Moving to Web Development...`);
          
          await Course.findByIdAndUpdate(
            course._id,
            { category: webDevCategory._id },
            { new: true }
          );
          
          if (!webDevCategory.courses.some(c => c.toString() === course._id.toString())) {
            webDevCategory.courses.push(course._id);
            await webDevCategory.save();
          }
          
          console.log(`  ✅ Moved to Web Development`);
        }
      }
      console.log("");
    }
    
    // Final verification
    console.log("\n📊 Final Verification:\n");
    const verifiedCourses = await Course.find({}).populate('category');
    
    verifiedCourses.forEach((course, index) => {
      console.log(`${index + 1}. ${course.courseName}`);
      console.log(`   Category: ${course.category?.name || 'ERROR: No category'}`);
      console.log(`   Category ID: ${course.category?._id || 'N/A'}`);
      console.log(`   Status: ${course.status}`);
      console.log("");
    });
    
    // Show categories with courses
    const finalCategories = await Category.find({}).populate('courses');
    console.log("📂 Categories with courses:\n");
    finalCategories.forEach(cat => {
      if (cat.courses.length > 0) {
        console.log(`✅ ${cat.name}: ${cat.courses.length} course(s)`);
        cat.courses.forEach(c => {
          console.log(`   - ${c.courseName}`);
        });
      }
    });
    
    console.log("\n✅ Catalog fix completed!");
    console.log("💡 Your catalog should now work properly.\n");
    
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await mongoose.connection.close();
    console.log("✅ Database connection closed");
    process.exit(0);
  }
}

forceFixCatalog();
