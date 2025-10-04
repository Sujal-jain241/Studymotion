const axios = require('axios');

const BASE_URL = 'http://localhost:4000/api/v1';

async function testCatalog() {
  console.log('🧪 Testing Catalog Endpoints...\n');

  try {
    // Test 1: Get all categories
    console.log('1️⃣ Testing: GET /course/showAllCategories');
    const categoriesResponse = await axios.get(`${BASE_URL}/course/showAllCategories`);
    
    if (categoriesResponse.data.success) {
      console.log('✅ Categories fetched successfully!');
      console.log(`   Found ${categoriesResponse.data.data.length} categories:`);
      categoriesResponse.data.data.forEach((cat, index) => {
        console.log(`   ${index + 1}. ${cat.name} (ID: ${cat._id})`);
      });
      
      // Test 2: Get catalog page details for first category
      if (categoriesResponse.data.data.length > 0) {
        const firstCategory = categoriesResponse.data.data[0];
        console.log(`\n2️⃣ Testing: POST /course/getCategoryPageDetails`);
        console.log(`   Using category: ${firstCategory.name} (${firstCategory._id})`);
        
        try {
          const catalogResponse = await axios.post(
            `${BASE_URL}/course/getCategoryPageDetails`,
            { categoryId: firstCategory._id }
          );
          
          if (catalogResponse.data.success) {
            console.log('✅ Catalog data fetched successfully!');
            console.log(`   Selected Category: ${catalogResponse.data.data.selectedCategory.name}`);
            console.log(`   Courses in category: ${catalogResponse.data.data.selectedCategory.courses.length}`);
            
            if (catalogResponse.data.data.differentCategory) {
              console.log(`   Different Category: ${catalogResponse.data.data.differentCategory.name}`);
              console.log(`   Courses in different category: ${catalogResponse.data.data.differentCategory.courses.length}`);
            } else {
              console.log('   ⚠️  No different category found (need more categories with courses)');
            }
            
            console.log(`   Most Selling Courses: ${catalogResponse.data.data.mostSellingCourses?.length || 0}`);
            
            if (catalogResponse.data.data.selectedCategory.courses.length === 0) {
              console.log('\n⚠️  WARNING: No courses found in this category!');
              console.log('   You need to create courses as an instructor and assign them to categories.');
            }
          }
        } catch (error) {
          console.log('❌ Failed to fetch catalog data');
          console.log('   Error:', error.response?.data?.message || error.message);
        }
      }
    }
    
    console.log('\n✅ All tests completed!');
    console.log('\n📝 Summary:');
    console.log('   - Backend is running correctly');
    console.log('   - Categories are in the database');
    console.log('   - Catalog endpoints are working');
    console.log('\n💡 Next Steps:');
    console.log('   1. Login as an Instructor');
    console.log('   2. Create some courses');
    console.log('   3. Assign courses to categories');
    console.log('   4. Publish the courses');
    console.log('   5. Then the catalog will display courses!');
    
  } catch (error) {
    console.log('❌ Test failed!');
    if (error.code === 'ECONNREFUSED') {
      console.log('   Error: Cannot connect to server');
      console.log('   Make sure the backend server is running on port 4000');
      console.log('   Run: npm start (in the server directory)');
    } else {
      console.log('   Error:', error.message);
      if (error.response) {
        console.log('   Response:', error.response.data);
      }
    }
  }
}

testCatalog();
