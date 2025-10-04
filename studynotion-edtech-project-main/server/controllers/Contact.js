const mailSender = require("../utils/mailSender");

// Contact form controller
exports.contactUs = async (req, res) => {
    try {
        const { firstname, lastname, email, phoneNo, message } = req.body;

        // Validate required fields
        if (!firstname || !email || !phoneNo || !message) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }

        // Create email content
        const emailContent = `
            <h2>New Contact Form Submission</h2>
            <p><strong>Name:</strong> ${firstname} ${lastname || ''}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Phone:</strong> ${phoneNo}</p>
            <p><strong>Message:</strong></p>
            <p>${message}</p>
        `;

        // Send email to admin
        try {
            await mailSender(
                "info@studynotion.com", // Replace with your admin email
                "New Contact Form Submission - StudyNotion",
                emailContent
            );
        } catch (emailError) {
            console.log("Email sending failed:", emailError.message);
            // Don't fail the request if email fails
        }

        // Send confirmation email to user
        try {
            const userEmailContent = `
                <h2>Thank you for contacting StudyNotion!</h2>
                <p>Dear ${firstname},</p>
                <p>We have received your message and will get back to you soon.</p>
                <p>Your message:</p>
                <p>${message}</p>
                <br>
                <p>Best regards,</p>
                <p>StudyNotion Team</p>
            `;

            await mailSender(
                email,
                "Thank you for contacting StudyNotion",
                userEmailContent
            );
        } catch (userEmailError) {
            console.log("User confirmation email failed:", userEmailError.message);
        }

        return res.status(200).json({
            success: true,
            message: "Your message has been sent successfully!",
        });

    } catch (error) {
        console.log("Contact form error:", error.message);
        return res.status(500).json({
            success: false,
            message: "Something went wrong. Please try again.",
        });
    }
};

