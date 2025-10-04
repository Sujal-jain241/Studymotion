require('dotenv').config();
const cloudinary = require('cloudinary').v2;

console.log('\n=== CLOUDINARY CREDENTIALS VERIFICATION ===\n');

// Check if environment variables are loaded
console.log('1. Environment Variables Check:');
console.log('   CLOUD_NAME:', process.env.CLOUD_NAME || '❌ NOT SET');
console.log('   API_KEY:', process.env.API_KEY || '❌ NOT SET');
console.log('   API_SECRET:', process.env.API_SECRET ? `${process.env.API_SECRET.substring(0, 4)}... (${process.env.API_SECRET.length} chars)` : '❌ NOT SET');
console.log('   FOLDER_NAME:', process.env.FOLDER_NAME || '❌ NOT SET');

// Check for common issues
console.log('\n2. Common Issues Check:');

// Check for extra spaces
if (process.env.API_SECRET) {
    const hasLeadingSpace = process.env.API_SECRET !== process.env.API_SECRET.trimStart();
    const hasTrailingSpace = process.env.API_SECRET !== process.env.API_SECRET.trimEnd();
    
    if (hasLeadingSpace || hasTrailingSpace) {
        console.log('   ⚠️  WARNING: API_SECRET has extra spaces!');
        console.log('   Length with spaces:', process.env.API_SECRET.length);
        console.log('   Length without spaces:', process.env.API_SECRET.trim().length);
    } else {
        console.log('   ✓ No extra spaces detected');
    }
    
    // Check for quotes
    if (process.env.API_SECRET.startsWith('"') || process.env.API_SECRET.startsWith("'")) {
        console.log('   ⚠️  WARNING: API_SECRET has quotes! Remove them from .env file');
    } else {
        console.log('   ✓ No quotes detected');
    }
    
    // Check length (typical Cloudinary API_SECRET is 27 characters)
    if (process.env.API_SECRET.length !== 27) {
        console.log(`   ⚠️  WARNING: API_SECRET length is ${process.env.API_SECRET.length} chars (expected ~27)`);
    } else {
        console.log('   ✓ API_SECRET length looks correct (27 chars)');
    }
}

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.API_KEY,
    api_secret: process.env.API_SECRET
});

console.log('\n3. Testing Cloudinary Authentication:');
console.log('   Attempting to verify credentials...\n');

// Test the credentials by calling Cloudinary API
cloudinary.api.ping()
    .then(result => {
        console.log('   ✅ SUCCESS! Cloudinary credentials are VALID!');
        console.log('   Status:', result.status);
        console.log('\n✓ Your Cloudinary connection is working correctly.');
        console.log('✓ The upload should work now.\n');
    })
    .catch(error => {
        console.log('   ❌ FAILED! Cloudinary credentials are INVALID!');
        console.log('   Error:', error.message);
        console.log('   HTTP Code:', error.http_code);
        
        console.log('\n=== SOLUTION ===');
        console.log('1. Go to: https://cloudinary.com/console');
        console.log('2. Click the "eye" icon to reveal API Secret');
        console.log('3. Copy the EXACT value (all 27 characters)');
        console.log('4. Open server/.env file');
        console.log('5. Update this line:');
        console.log('   API_SECRET=paste_your_secret_here');
        console.log('6. Make sure:');
        console.log('   - No spaces before or after the =');
        console.log('   - No quotes around the value');
        console.log('   - Copy the complete secret');
        console.log('7. Save the file and restart your server');
        console.log('8. Run this script again: node verify-cloudinary.js\n');
    });
