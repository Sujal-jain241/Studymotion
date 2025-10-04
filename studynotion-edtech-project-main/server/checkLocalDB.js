const mongoose = require("mongoose");

// Connect to local MongoDB
const localUrl = "mongodb://127.0.0.1:27017/studynotion";

mongoose.connect(localUrl, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(async () => {
    console.log("✓ Connected to local MongoDB\n");
    
    // Get all collections
    const collections = await mongoose.connection.db.listCollections().toArray();
    
    console.log("=== Database Collections ===");
    for (const collection of collections) {
        const count = await mongoose.connection.db.collection(collection.name).countDocuments();
        console.log(`- ${collection.name}: ${count} documents`);
    }
    
    // Check users specifically
    const User = require("./models/User");
    const users = await User.find({}).limit(3);
    
    console.log("\n=== Sample Users ===");
    if (users.length === 0) {
        console.log("⚠️  NO USERS FOUND in local database!");
        console.log("   You need to either:");
        console.log("   1. Whitelist your IP in MongoDB Atlas, OR");
        console.log("   2. Create users in your local MongoDB");
    } else {
        users.forEach(user => {
            console.log(`\n- ${user.email}`);
            console.log(`  Name: ${user.firstName} ${user.lastName}`);
            console.log(`  Account Type: ${user.accountType}`);
            console.log(`  Has Profile: ${!!user.additionalDetails}`);
        });
    }
    
    process.exit(0);
})
.catch((error) => {
    console.error("✗ Failed to connect to local MongoDB");
    console.error("Error:", error.message);
    console.log("\nMake sure MongoDB is installed and running locally:");
    console.log("- Download: https://www.mongodb.com/try/download/community");
    console.log("- Or use MongoDB Atlas by whitelisting your IP");
    process.exit(1);
});
