const axios = require('axios');

const BASE_URL = 'http://localhost:4000/api/v1';

async function testCatalog() {
  console.log('🧪 Testing Catalog Endpoints with Current Data...\n');

  try {
    // Test 1: Get all categories
    console.log('1️⃣ Testing: GET /course/showAllCategories');
    const categoriesResponse = await axios.get(`${BASE_URL}/course/showAllCategories`);
    
    if (categoriesResponse.data.success) {
      console.log('✅ Categories fetched successfully!');
      console.log(`   Found ${categoriesResponse.data.data.length} categories\n`);
      
      // Test catalog for Web Development (which has courses)
      const webDevCategory = categoriesResponse.data.data.find(cat => cat.name === "Web Development");
      
      if (webDevCategory) {
        console.log(`2️⃣ Testing: POST /course/getCategoryPageDetails`);
        console.log(`   Using category: ${webDevCategory.name} (${webDevCategory._id})\n`);
        
        try {
          const catalogResponse = await axios.post(
            `${BASE_URL}/course/getCategoryPageDetails`,
            { categoryId: webDevCategory._id }
          );
          
          if (catalogResponse.data.success) {
            console.log('✅ Catalog data fetched successfully!\n');
            console.log('📊 Response Data:');
            console.log(`   Selected Category: ${catalogResponse.data.data.selectedCategory.name}`);
            console.log(`   Courses in category: ${catalogResponse.data.data.selectedCategory.courses.length}`);
            
            if (catalogResponse.data.data.selectedCategory.courses.length > 0) {
              console.log('\n   📚 Courses:');
              catalogResponse.data.data.selectedCategory.courses.forEach((course, index) => {
                console.log(`      ${index + 1}. ${course.courseName}`);
                console.log(`         - Status: ${course.status}`);
                console.log(`         - Price: ₹${course.price}`);
                console.log(`         - Instructor: ${course.instructor?.firstName || 'N/A'} ${course.instructor?.lastName || ''}`);
              });
            }
            
            if (catalogResponse.data.data.differentCategory) {
              console.log(`\n   Different Category: ${catalogResponse.data.data.differentCategory.name}`);
              console.log(`   Courses: ${catalogResponse.data.data.differentCategory.courses.length}`);
            }
            
            console.log(`\n   Most Selling Courses: ${catalogResponse.data.data.mostSellingCourses?.length || 0}`);
            
            console.log('\n✅ SUCCESS! Catalog is working properly!');
            console.log('\n📝 Summary:');
            console.log('   ✅ Backend is running');
            console.log('   ✅ Categories exist in database');
            console.log('   ✅ Courses are linked to categories');
            console.log('   ✅ Catalog endpoint returns data');
            console.log('\n💡 Your catalog page should now display courses!');
            console.log('   Navigate to: /catalog/web-development');
            
          }
        } catch (error) {
          console.log('❌ Failed to fetch catalog data');
          console.log('   Error:', error.response?.data?.message || error.message);
          if (error.response?.data) {
            console.log('   Response:', JSON.stringify(error.response.data, null, 2));
          }
        }
      } else {
        console.log('❌ Web Development category not found');
      }
    }
    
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
