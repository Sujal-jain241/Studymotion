const nodemailer = require("nodemailer");

const mailSender = async (email, title, body) => {
    try {
        // Check if required environment variables are set
        if (!process.env.MAIL_HOST || !process.env.MAIL_USER || !process.env.MAIL_PASS) {
            console.log("Mail configuration missing. Please check environment variables.");
            throw new Error("Mail configuration not found");
        }

        let transporter = nodemailer.createTransport({
            host: process.env.MAIL_HOST,
            port: process.env.MAIL_PORT || 587,
            secure: false, // true for 465, false for other ports
            auth: {
                user: process.env.MAIL_USER,
                pass: process.env.MAIL_PASS,
            }
        });

        // Verify transporter configuration
        await transporter.verify();
        console.log("Mail transporter verified successfully");

        let info = await transporter.sendMail({
            from: process.env.MAIL_USER,
            to: `${email}`,
            subject: `${title}`,
            html: `${body}`,
        });
        
        console.log("Email sent successfully:", info.messageId);
        return info;
    } catch (error) {
        console.log("Mail sending error:", error.message);
        throw error;
    }
}

module.exports = mailSender;