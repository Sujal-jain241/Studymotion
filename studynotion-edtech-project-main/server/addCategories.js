const axios = require('axios');

// Default categories to add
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

// Add categories through API
const addCategories = async () => {
  try {
    console.log("Adding categories...");
    
    for (const category of defaultCategories) {
      try {
        const response = await axios.post('http://localhost:4000/api/v1/course/createCategory', {
          name: category.name,
          description: category.description
        }, {
          headers: {
            'Content-Type': 'application/json',
            // Note: You'll need to add a valid admin token here
            // 'Authorization': 'Bearer YOUR_ADMIN_TOKEN'
          }
        });
        
        console.log(`✅ Added category: ${category.name}`);
      } catch (error) {
        console.log(`❌ Failed to add category: ${category.name}`);
        console.log("Error:", error.response?.data || error.message);
      }
    }
    
    // Check final categories
    const checkResponse = await axios.get('http://localhost:4000/api/v1/course/showAllCategories');
    console.log("\n📋 Final categories in database:");
    console.log(JSON.stringify(checkResponse.data, null, 2));
    
  } catch (error) {
    console.error("Error adding categories:", error.message);
  }
};

addCategories();


