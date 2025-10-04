# StudyNotion Setup Guide - Fix Signup & OTP Issues

## Issues Fixed

✅ **OTP Model**: Removed automatic email sending that was causing conflicts  
✅ **SendOTP Controller**: Added better error handling and manual email sending  
✅ **Mail Sender**: Improved error handling and validation  
✅ **Frontend Error Handling**: Better error messages for users  

## Step 1: Database Setup

### Option A: MongoDB Atlas (Recommended)
1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Create a free cluster
3. Get your connection string
4. Add it to your `.env` file

### Option B: Local MongoDB
1. Install MongoDB locally
2. Start MongoDB service
3. Use connection string: `mongodb://127.0.0.1:27017/studynotion`

## Step 2: Email Configuration

### Gmail Setup (Recommended)
1. **Enable 2-Factor Authentication** on your Gmail account
2. **Generate App Password**:
   - Go to Google Account → Security → 2-Step Verification → App passwords
   - Generate password for "Mail"
   - Use this as your `MAIL_PASS`

### Alternative: SendGrid
1. Create SendGrid account
2. Get API key
3. Use SendGrid SMTP settings

## Step 3: Environment Variables

Create `.env` file in `server` directory:

```env
# Database
MONGODB_URL=your_mongodb_connection_string

# JWT
JWT_SECRET=your_secret_key_here

# Email (Gmail Example)
MAIL_HOST=smtp.gmail.com
MAIL_PORT=587
MAIL_USER=your_email@gmail.com
MAIL_PASS=your_app_password

# Server
PORT=4000
NODE_ENV=development
```

## Step 4: Install Dependencies

```bash
# In server directory
npm install

# In main directory (for frontend)
npm install
```

## Step 5: Start the Application

### Terminal 1 - Start Backend
```bash
cd server
npm run dev
```

### Terminal 2 - Start Frontend
```bash
npm start
```

## Step 6: Test Signup Process

1. Go to `http://localhost:3000/signup`
2. Fill in the signup form
3. Check server console for OTP (it will be logged)
4. Enter the OTP in the verification page
5. Complete signup

## Troubleshooting

### OTP Not Sending
- Check server console for error messages
- Verify email configuration in `.env`
- Ensure MongoDB is connected
- Check if email service credentials are correct

### Database Connection Issues
- Verify MongoDB connection string
- Check if MongoDB service is running
- Ensure network connectivity

### Frontend Issues
- Check browser console for errors
- Verify API endpoints are correct
- Ensure backend is running on correct port

## Development Features

- **OTP Logging**: OTPs are logged to console for testing
- **Better Error Messages**: More specific error feedback
- **Email Fallback**: App continues working even if email fails

## Production Notes

Before deploying to production:
1. Remove OTP logging from console
2. Remove OTP from API response
3. Set up proper email service
4. Use environment-specific configurations

