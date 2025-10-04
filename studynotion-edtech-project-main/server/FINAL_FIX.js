const mongoose = require("mongoose");
const Category = require("./models/Category");
const Course = require("./models/Course");

// Use the EXACT same connection as the main app
const database = require("./config/database");

async function finalFix() {
  try {
    // Connect using the app's database config
    await database.connect();
    
    console.log("\n🔧 FINAL FIX - Cleaning up all category duplicates...\n");
    console.log(`Connected to database: ${mongoose.connection.name}\n`);
    
    // Get ALL categories
    const allCategories = await Category.find({}).sort({ _id: 1 });
    console.log(`📂 Total categories found: ${allCategories.length}\n`);
    
    // List all categories with their IDs
    console.log("Current categories:");
    allCategories.forEach((cat, i) => {
      console.log(`${i + 1}. ${cat.name} (ID: ${cat._id}, Courses: ${cat.courses.length})`);
    });
    
    // Group by name to find duplicates
    const categoryMap = new Map();
    allCategories.forEach(cat => {
      if (!categoryMap.has(cat.name)) {
        categoryMap.set(cat.name, []);
      }
      categoryMap.get(cat.name).push(cat);
    });
    
    console.log("\n🔍 Checking for duplicates...\n");
    
    // Process duplicates
    for (const [name, cats] of categoryMap.entries()) {
      if (cats.length > 1) {
        console.log(`⚠️  Found ${cats.length} duplicates of "${name}"`);
        
        // Keep the one with courses, or the newest one
        const catWithCourses = cats.find(c => c.courses.length > 0);
        const keepCat = catWithCourses || cats[cats.length - 1];
        
        console.log(`   Keeping: ${keepCat._id} (${keepCat.courses.length} courses)`);
        
        // Delete others and update course references
        for (const cat of cats) {
          if (cat._id.toString() !== keepCat._id.toString()) {
            console.log(`   Deleting: ${cat._id}`);
            
            // Update any courses pointing to this category
            await Course.updateMany(
              { category: cat._id },
              { category: keepCat._id }
            );
            
            // Merge courses array
            for (const courseId of cat.courses) {
              if (!keepCat.courses.includes(courseId)) {
                await Category.findByIdAndUpdate(
                  keepCat._id,
                  { $addToSet: { courses: courseId } }
                );
              }
            }
            
            // Delete the duplicate
            await Category.findByIdAndDelete(cat._id);
          }
        }
      }
    }
    
    console.log("\n✅ Cleanup complete!\n");
    
    // Verify all courses are linked
    console.log("🔗 Verifying course-category links...\n");
    const allCourses = await Course.find({});
    
    for (const course of allCourses) {
      if (course.category) {
        const cat = await Category.findById(course.category);
        if (cat) {
          if (!cat.courses.includes(course._id)) {
            console.log(`   Fixing: Adding "${course.courseName}" to "${cat.name}" courses array`);
            await Category.findByIdAndUpdate(
              cat._id,
              { $addToSet: { courses: course._id } }
            );
          }
        } else {
          console.log(`   ⚠️  Course "${course.courseName}" has invalid category reference`);
        }
      }
    }
    
    // Final report
    console.log("\n📊 FINAL STATUS:\n");
    const finalCategories = await Category.find({}).populate('courses');
    
    finalCategories.forEach(cat => {
      console.log(`${cat.name} (ID: ${cat._id})`);
      console.log(`   Courses: ${cat.courses.length}`);
      if (cat.courses.length > 0) {
        cat.courses.forEach(course => {
          console.log(`      - ${course.courseName} (${course.status})`);
        });
      }
      console.log("");
    });
    
    console.log("✅ ALL DONE! Your catalog should now work correctly.\n");
    console.log("📝 Next steps:");
    console.log("   1. Restart your backend server if it's running");
    console.log("   2. Refresh your frontend");
    console.log("   3. Navigate to /catalog/web-development");
    console.log("   4. You should see your courses!\n");
    
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await mongoose.connection.close();
    console.log("✅ Database connection closed");
    process.exit(0);
  }
}

finalFix();
