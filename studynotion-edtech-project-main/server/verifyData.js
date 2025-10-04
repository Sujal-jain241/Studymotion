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

// Verify data
const verifyData = async () => {
  try {
    console.log("\n🔍 Verifying Database Data...\n");
    
    // Get all categories
    const categories = await Category.find({});
    console.log(`📂 Total Categories: ${categories.length}\n`);
    
    // Get all courses
    const courses = await Course.find({});
    console.log(`📚 Total Courses: ${courses.length}\n`);
    
    // Check each course's category reference
    console.log("🔗 Course-Category Links:\n");
    for (const course of courses) {
      console.log(`Course: ${course.courseName} (${course._id})`);
      console.log(`   Category ID in course: ${course.category}`);
      
      // Check if this category ID exists
      const categoryExists = await Category.findById(course.category);
      if (categoryExists) {
        console.log(`   ✅ Category exists: ${categoryExists.name}`);
        
        // Check if course is in category's courses array
        if (categoryExists.courses.includes(course._id)) {
          console.log(`   ✅ Course is in category's courses array`);
        } else {
          console.log(`   ❌ Course is NOT in category's courses array - FIXING...`);
          await Category.findByIdAndUpdate(
            course.category,
            { $addToSet: { courses: course._id } }
          );
          console.log(`   ✅ Added course to category's courses array`);
        }
      } else {
        console.log(`   ❌ Category does NOT exist! Invalid reference.`);
        console.log(`   Available categories:`);
        categories.forEach(cat => {
          console.log(`      - ${cat.name} (${cat._id})`);
        });
      }
      console.log("");
    }
    
    // Final verification
    console.log("\n📊 Final Status:\n");
    const updatedCategories = await Category.find({}).populate('courses');
    updatedCategories.forEach(cat => {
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
    console.error("Error verifying data:", error);
  } finally {
    mongoose.connection.close();
    console.log("\n✅ Database connection closed");
  }
};

// Run the script
const runScript = async () => {
  await connectDB();
  await verifyData();
};

runScript();
