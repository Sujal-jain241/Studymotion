const mongoose = require("mongoose");
const Course = require("./models/Course");
const Category = require("./models/Category");
const database = require("./config/database");

async function fixCatalogData() {
  try {
    await database.connect();
    
    console.log("\n🔧 Fixing Catalog Data...\n");
    console.log(`Database: ${mongoose.connection.name}\n`);
    
    // Step 1: Check existing categories
    let categories = await Category.find({});
    console.log(`📂 Existing Categories: ${categories.length}\n`);
    
    if (categories.length === 0) {
      console.log("❌ No categories found. Creating default categories...\n");
      
      // Create default categories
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
      
      for (const cat of defaultCategories) {
        const newCategory = await Category.create(cat);
        console.log(`✅ Created category: ${newCategory.name}`);
      }
      
      categories = await Category.find({});
      console.log(`\n✅ Total categories created: ${categories.length}\n`);
    } else {
      console.log("✅ Categories already exist:\n");
      categories.forEach((cat, index) => {
        console.log(`${index + 1}. ${cat.name}`);
      });
      console.log("");
    }
    
    // Step 2: Get all courses and check their categories
    const allCoursesCheck = await Course.find({});
    console.log(`\n📚 Total courses in database: ${allCoursesCheck.length}\n`);
    
    // Get the Web Development category
    const webDevCategory = categories.find(cat => cat.name === "Web Development") || categories[0];
    console.log(`🎯 Target category: ${webDevCategory.name} (ID: ${webDevCategory._id})\n`);
    
    let updatedCount = 0;
    
    for (const course of allCoursesCheck) {
      console.log(`Checking course: ${course.courseName}`);
      console.log(`  Current category: ${course.category || 'null/undefined'}`);
      
      // Check if category is missing or invalid
      if (!course.category) {
        console.log(`  ⚠️ No category assigned, updating...`);
        
        // Force update using updateOne
        await Course.updateOne(
          { _id: course._id },
          { $set: { category: webDevCategory._id } }
        );
        
        // Add course to category's courses array
        if (!webDevCategory.courses.includes(course._id)) {
          webDevCategory.courses.push(course._id);
        }
        
        console.log(`  ✅ Assigned to "${webDevCategory.name}"\n`);
        updatedCount++;
      } else {
        console.log(`  ✅ Already has category\n`);
      }
    }
    
    if (updatedCount > 0) {
      await webDevCategory.save();
      console.log(`✅ Updated ${updatedCount} course(s) and saved category\n`);
    }
    
    // Step 3: Verify the fix
    console.log("\n📊 Final Status:\n");
    const allCourses = await Course.find({}).populate('category');
    
    allCourses.forEach((course, index) => {
      console.log(`${index + 1}. ${course.courseName}`);
      console.log(`   Category: ${course.category?.name || 'No category'}`);
      console.log(`   Status: ${course.status}`);
      console.log("");
    });
    
    // Show categories with course counts
    const categoriesWithCourses = await Category.find({}).populate('courses');
    console.log("📂 Categories with courses:\n");
    categoriesWithCourses.forEach(cat => {
      console.log(`${cat.name}: ${cat.courses.length} course(s)`);
    });
    
    console.log("\n✅ Catalog data is now ready!");
    console.log("💡 You can now visit the catalog page in your app.\n");
    
  } catch (error) {
    console.error("❌ Error:", error);
  } finally {
    await mongoose.connection.close();
    console.log("✅ Database connection closed");
    process.exit(0);
  }
}

fixCatalogData();
