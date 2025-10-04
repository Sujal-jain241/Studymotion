const cloudinary = require("cloudinary").v2; //! Cloudinary is being required

exports.cloudinaryConnect = () => {
	try {
		cloudinary.config({
			//!    ########   Configuring the Cloudinary to Upload MEDIA ########
			cloud_name: process.env.CLOUD_NAME,
			api_key: process.env.API_KEY,
			api_secret: process.env.API_SECRET,
		});
		
		// Verify configuration
		const config = cloudinary.config();
		if (config.cloud_name && config.api_key && config.api_secret) {
			console.log("✓ Cloudinary Connected Successfully");
			console.log(`  Cloud Name: ${config.cloud_name}`);
		} else {
			console.log("✗ Cloudinary Connection Failed - Missing credentials in .env file");
		}
	} catch (error) {
		console.log("✗ Cloudinary Connection Error:", error.message);
	}
};