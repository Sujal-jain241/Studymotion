const cloudinary = require('cloudinary').v2

exports.uploadImageToCloudinary = async (file, folder, height, quality) => {
    try {
        // Validate Cloudinary configuration
        const config = cloudinary.config();
        if (!config.cloud_name || !config.api_key || !config.api_secret) {
            throw new Error(
                'Cloudinary configuration is missing. Please check your .env file and ensure CLOUD_NAME, API_KEY, and API_SECRET are set correctly.'
            );
        }

        // Validate file
        if (!file || !file.tempFilePath) {
            throw new Error('Invalid file object. File must have a tempFilePath property.');
        }

        console.log('Uploading to Cloudinary with config:', {
            cloud_name: config.cloud_name,
            folder: folder,
            has_api_key: !!config.api_key,
            has_api_secret: !!config.api_secret
        });

        const options = { folder };
        if (height) {
            options.height = height;
        }
        if (quality) {
            options.quality = quality;
        }
        options.resource_type = "auto";

        const result = await cloudinary.uploader.upload(file.tempFilePath, options);
        console.log('Cloudinary upload successful:', result.secure_url);
        return result;
    } catch (error) {
        console.error('=== CLOUDINARY UPLOAD ERROR ===');
        console.error('Error message:', error.message);
        console.error('Error details:', error);
        
        // Provide more specific error messages
        if (error.message.includes('Invalid Signature')) {
            throw new Error(
                'Cloudinary authentication failed. Your API_KEY or API_SECRET is incorrect. Please verify your Cloudinary credentials in the .env file.'
            );
        }
        
        throw error;
    }
}