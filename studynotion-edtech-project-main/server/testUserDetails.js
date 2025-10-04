const mongoose = require("mongoose");
require("dotenv").config();

const User = require("./models/User");
const Profile = require("./models/Profile");

// Connect to database
mongoose.connect(process.env.MONGODB_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
})
.then(() => console.log("DB Connected Successfully"))
.catch((error) => {
    console.log("DB Connection Failed");
    console.error(error);
    process.exit(1);
});

async function checkUserDetails() {
    try {
        // Find all users
        const users = await User.find({}).limit(5);
        
        console.log(`\nFound ${users.length} users (showing first 5):\n`);
        
        for (const user of users) {
            console.log(`\n--- User: ${user.email} ---`);
            console.log(`ID: ${user._id}`);
            console.log(`Name: ${user.firstName} ${user.lastName}`);
            console.log(`Account Type: ${user.accountType}`);
            console.log(`Has additionalDetails: ${!!user.additionalDetails}`);
            console.log(`additionalDetails ID: ${user.additionalDetails}`);
            
            // Try to populate
            if (user.additionalDetails) {
                try {
                    const profile = await Profile.findById(user.additionalDetails);
                    if (profile) {
                        console.log(`✓ Profile found: ${JSON.stringify(profile)}`);
                    } else {
                        console.log(`✗ Profile NOT found for ID: ${user.additionalDetails}`);
                        console.log(`  This user needs a profile created!`);
                    }
                } catch (err) {
                    console.log(`✗ Error fetching profile: ${err.message}`);
                }
            } else {
                console.log(`✗ No additionalDetails reference - needs to be created`);
            }
        }
        
        // Check for users with broken references
        console.log("\n\n=== Checking for broken references ===");
        const usersWithDetails = await User.find({ additionalDetails: { $exists: true, $ne: null } });
        
        for (const user of usersWithDetails) {
            const profile = await Profile.findById(user.additionalDetails);
            if (!profile) {
                console.log(`\n⚠️  BROKEN REFERENCE FOUND:`);
                console.log(`   User: ${user.email} (${user._id})`);
                console.log(`   Missing Profile ID: ${user.additionalDetails}`);
            }
        }
        
        console.log("\n\nDiagnostic complete!");
        process.exit(0);
        
    } catch (error) {
        console.error("Error:", error);
        process.exit(1);
    }
}

// Run the check
setTimeout(checkUserDetails, 1000);
