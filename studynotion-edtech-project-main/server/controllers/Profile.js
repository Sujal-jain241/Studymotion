const Profile = require("../models/Profile");
const User = require("../models/User");
const { uploadImageToCloudinary } = require("../utils/imageUploader");
// Method for updating a profile
exports.updateProfile = async (req, res) => {
	try {
		const { 
			firstName = "", 
			lastName = "", 
			dateOfBirth = "", 
			about = "", 
			contactNumber = "",
			gender = ""
		} = req.body;
		const id = req.user.id;

		// Find the profile by id
		const userDetails = await User.findById(id);
		const profile = await Profile.findById(userDetails.additionalDetails);

		// Update the user fields
		if (firstName) userDetails.firstName = firstName;
		if (lastName) userDetails.lastName = lastName;
		await userDetails.save();

		// Update the profile fields
		if (dateOfBirth) profile.dateOfBirth = dateOfBirth;
		if (about) profile.about = about;
		if (contactNumber) profile.contactNumber = contactNumber;
		if (gender) profile.gender = gender;

		// Save the updated profile
		await profile.save();

		// Get updated user details
		const updatedUserDetails = await User.findById(id).populate("additionalDetails");

		return res.json({
			success: true,
			message: "Profile updated successfully",
			updatedUserDetails,
		});
	} catch (error) {
		console.log(error);
		return res.status(500).json({
			success: false,
			error: error.message,
		});
	}
};

exports.deleteAccount = async (req, res) => {
	try {
		// TODO: Find More on Job Schedule
		// const job = schedule.scheduleJob("10 * * * * *", function () {
		// 	console.log("The answer to life, the universe, and everything!");
		// });
		// console.log(job);
		console.log("Printing ID: ", req.user.id);
		const id = req.user.id;
		
		const user = await User.findById({ _id: id });
		if (!user) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}
		// Delete Assosiated Profile with the User
		await Profile.findByIdAndDelete({ _id: user.additionalDetails });
		// TODO: Unenroll User From All the Enrolled Courses
		// Now Delete User
		await User.findByIdAndDelete({ _id: id });
		res.status(200).json({
			success: true,
			message: "User deleted successfully",
		});
	} catch (error) {
		console.log(error);
		res
			.status(500)
			.json({ success: false, message: "User Cannot be deleted successfully" });
	}
};

exports.getAllUserDetails = async (req, res) => {
	try {
		const id = req.user.id;
		
		// Validate user ID
		if (!id) {
			return res.status(400).json({
				success: false,
				message: "User ID not found in request",
			});
		}

		let userDetails = await User.findById(id).exec();
		
		// Check if user exists
		if (!userDetails) {
			return res.status(404).json({
				success: false,
				message: "User not found",
			});
		}

		// If user has additionalDetails, try to populate it
		if (userDetails.additionalDetails) {
			try {
				userDetails = await User.findById(id)
					.populate("additionalDetails")
					.exec();
			} catch (populateError) {
				console.error("Error populating additionalDetails:", populateError);
				// Continue with unpopulated user details
			}
		} else {
			// Create a default profile if it doesn't exist
			const newProfile = await Profile.create({
				gender: null,
				dateOfBirth: null,
				about: null,
				contactNumber: null,
			});
			
			userDetails.additionalDetails = newProfile._id;
			await userDetails.save();
			
			// Fetch the updated user with populated details
			userDetails = await User.findById(id)
				.populate("additionalDetails")
				.exec();
		}

		console.log("User details fetched successfully");
		
		res.status(200).json({
			success: true,
			message: "User Data fetched successfully",
			data: userDetails,
		});
	} catch (error) {
		console.error("GET_ALL_USER_DETAILS ERROR:", error);
		return res.status(500).json({
			success: false,
			message: error.message || "Failed to fetch user details",
		});
	}
};

exports.updateDisplayPicture = async (req, res) => {
    try {
      console.log("=== UPDATE DISPLAY PICTURE REQUEST ===");
      console.log("User ID:", req.user.id);
      console.log("Files received:", req.files);
      
      // Validate file upload
      if (!req.files || !req.files.displayPicture) {
        return res.status(400).json({
          success: false,
          message: "No display picture file uploaded. Please select an image file.",
        });
      }
      
      const displayPicture = req.files.displayPicture;
      const userId = req.user.id;
      
      console.log("Uploading display picture to Cloudinary...");
      const image = await uploadImageToCloudinary(
        displayPicture,
        process.env.FOLDER_NAME,
        1000,
        1000
      );
      
      console.log("Display picture uploaded successfully:", image.secure_url);
      
      const updatedProfile = await User.findByIdAndUpdate(
        { _id: userId },
        { image: image.secure_url },
        { new: true }
      ).populate("additionalDetails");
      
      console.log("User profile updated with new image");
      
      res.send({
        success: true,
        message: `Image Updated successfully`,
        data: updatedProfile,
      });
    } catch (error) {
      console.error("=== UPDATE DISPLAY PICTURE ERROR ===");
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
      
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    }
};
  
exports.getEnrolledCourses = async (req, res) => {
    try {
      const userId = req.user.id
      const userDetails = await User.findOne({
        _id: userId,
      })
        .populate("courses")
        .exec()
      if (!userDetails) {
        return res.status(400).json({
          success: false,
          message: `Could not find user with id: ${userDetails}`,
        })
      }
      return res.status(200).json({
        success: true,
        data: userDetails.courses,
      })
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message,
      })
    }
};

// Get instructor dashboard data
exports.getInstructorDashboard = async (req, res) => {
    try {
        const instructorId = req.user.id;
        
        // Find all courses created by this instructor
        const courses = await User.findById(instructorId)
            .populate({
                path: "courses",
                populate: {
                    path: "category",
                    model: "Category"
                }
            })
            .exec();
        
        if (!courses) {
            return res.status(404).json({
                success: false,
                message: "Instructor not found"
            });
        }
        
        // Calculate statistics for each course
        const courseStats = courses.courses.map(course => ({
            _id: course._id,
            courseName: course.courseName,
            totalStudentsEnrolled: course.studentsEnrolled ? course.studentsEnrolled.length : 0,
            totalAmountGenerated: course.studentsEnrolled ? course.studentsEnrolled.length * course.price : 0,
            category: course.category
        }));
        
        return res.status(200).json({
            success: true,
            courses: courseStats
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch instructor dashboard data",
            error: error.message
        });
    }
};