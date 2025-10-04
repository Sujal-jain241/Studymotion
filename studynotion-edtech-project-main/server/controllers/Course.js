const Course = require("../models/Course");
const Category = require("../models/Category");
const User = require("../models/User");
const CourseProgress = require("../models/CourseProgress");
const { uploadImageToCloudinary } = require("../utils/imageUploader");

// Function to create a new course
exports.createCourse = async (req, res) => {
    try {
        // Get user ID from request object
        const userId = req.user.id;

        // Log incoming request for debugging
        console.log("=== CREATE COURSE REQUEST ===");
        console.log("User ID:", userId);
        console.log("Request body:", req.body);
        console.log("Request files:", req.files);

        // Get all required fields from request body
        let {
            courseName,
            courseDescription,
            whatYouWillLearn,
            price,
            tag,
            category,
            status,
            instructions,
        } = req.body;

        // Normalize incoming "tag" and "instructions" if sent as JSON strings (from FormData)
        try {
            if (typeof tag === "string") {
                tag = JSON.parse(tag);
            }
        } catch (e) {
            console.log("Error parsing tag:", e.message);
            // If parsing fails, treat as single item array
            tag = tag ? [tag] : [];
        }
        try {
            if (typeof instructions === "string") {
                instructions = JSON.parse(instructions);
            }
        } catch (e) {
            console.log("Error parsing instructions:", e.message);
            // If parsing fails, treat as single item array
            instructions = instructions ? [instructions] : [];
        }

        // Get thumbnail image from request files; validate presence
        const thumbnail = req.files && req.files.thumbnailImage ? req.files.thumbnailImage : null;
        console.log("Thumbnail found:", !!thumbnail);

        // Validate required fields with detailed logging
        console.log("Validation check:");
        console.log("- courseName:", !!courseName);
        console.log("- courseDescription:", !!courseDescription);
        console.log("- whatYouWillLearn:", !!whatYouWillLearn);
        console.log("- price:", !!price);
        console.log("- tag:", tag);
        console.log("- category:", !!category);
        console.log("- thumbnail:", !!thumbnail);

        // Check if any of the required fields are missing
        if (!courseName || !courseDescription || !whatYouWillLearn || !price || !category) {
            return res.status(400).json({
                success: false,
                message: "All Fields are Mandatory",
                missing: {
                    courseName: !courseName,
                    courseDescription: !courseDescription,
                    whatYouWillLearn: !whatYouWillLearn,
                    price: !price,
                    category: !category,
                }
            });
        }

        if (!thumbnail) {
            return res.status(400).json({
                success: false,
                message: "Thumbnail image (thumbnailImage) is required",
            });
        }

        // Ensure tag is an array
        if (!tag || (Array.isArray(tag) && tag.length === 0)) {
            tag = [];
        }

        // Ensure instructions is an array
        if (!instructions || (Array.isArray(instructions) && instructions.length === 0)) {
            instructions = [];
        }

        if (!status || status === undefined) {
            status = "Draft";
        }

        // Check if the user is an instructor
        const instructorDetails = await User.findById(userId);
        console.log("Instructor details:", instructorDetails);

        if (!instructorDetails) {
            return res.status(404).json({
                success: false,
                message: "Instructor Details Not Found",
            });
        }

        if (instructorDetails.accountType !== "Instructor") {
            return res.status(403).json({
                success: false,
                message: "User is not an Instructor",
            });
        }

        // Check if the category is valid
        const categoryDetails = await Category.findById(category);
        console.log("Category details:", categoryDetails);
        
        if (!categoryDetails) {
            return res.status(404).json({
                success: false,
                message: "Category Details Not Found",
            });
        }

        // Upload the Thumbnail to Cloudinary
        console.log("Uploading thumbnail to Cloudinary...");
        const thumbnailImage = await uploadImageToCloudinary(
            thumbnail,
            process.env.FOLDER_NAME
        );
        console.log("Thumbnail uploaded:", thumbnailImage.secure_url);

        // Create a new course with the given details
        console.log("Creating course with data:", {
            courseName,
            courseDescription,
            instructor: instructorDetails._id,
            whatYouWillLearn,
            price,
            tag,
            category: categoryDetails._id,
            thumbnail: thumbnailImage.secure_url,
            status,
            instructions,
        });

        const newCourse = await Course.create({
            courseName,
            courseDescription,
            instructor: instructorDetails._id,
            whatYouWillLearn: whatYouWillLearn,
            price,
            tag: tag,
            category: categoryDetails._id,
            thumbnail: thumbnailImage.secure_url,
            status: status,
            instructions: instructions,
        });

        console.log("Course created successfully:", newCourse._id);

        // Add the new course to the User Schema of the Instructor
        await User.findByIdAndUpdate(
            instructorDetails._id,
            {
                $push: {
                    courses: newCourse._id,
                },
            },
            { new: true }
        );

        console.log("Course added to instructor's courses");

        // Add the new course to the Categories
        await Category.findByIdAndUpdate(
            category,
            {
                $push: {
                    courses: newCourse._id,
                },
            },
            { new: true }
        );

        console.log("Course added to category");

        // Return the new course and a success message
        res.status(200).json({
            success: true,
            data: newCourse,
            message: "Course Created Successfully",
        });
    } catch (error) {
        // Handle any errors that occur during the creation of the course
        console.error("=== CREATE COURSE ERROR ===");
        console.error("Error message:", error.message);
        console.error("Error stack:", error.stack);
        res.status(500).json({
            success: false,
            message: "Failed to create course",
            error: error.message,
        });
    }
};

exports.getAllCourses = async (req, res) => {
    try {
        const allCourses = await Course.find(
            {},
            {
                courseName: true,
                price: true,
                thumbnail: true,
                instructor: true,
                ratingAndReviews: true,
                studentsEnrolled: true,
            }
        )
            .populate("instructor")
            .exec();
        return res.status(200).json({
            success: true,
            data: allCourses,
        });
    } catch (error) {
        console.log(error);
        return res.status(404).json({
            success: false,
            message: `Can't Fetch Course Data`,
            error: error.message,
        });
    }
};

//getCourseDetails
exports.getCourseDetails = async (req, res) => {
    try {
        //get id
        const { courseId } = req.body;
        //find course details
        const courseDetails = await Course.findById(courseId)
            .populate(
                {
                    path: "instructor",
                    populate: {
                        path: "additionalDetails",
                    },
                }
            )
            .populate("category")
            .populate("ratingAndReviews")
            .populate({
                path: "courseContent",
                populate: {
                    path: "subSection",
                },
            })
            .exec();

        //validation
        if (!courseDetails) {
            return res.status(400).json({
                success: false,
                message: `Could not find the course with ${courseId}`,
            });
        }
        //return response
        return res.status(200).json({
            success: true,
            message: "Course Details fetched successfully",
            data: {
                courseDetails,
            },
        })

    }
    catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
}

// Get all courses created by a specific instructor
exports.getInstructorCourses = async (req, res) => {
    try {
        const instructorId = req.user.id;

        // Find all courses created by this instructor
        const instructorCourses = await Course.find({ instructor: instructorId })
            .populate("category")
            .populate("ratingAndReviews")
            .exec();

        return res.status(200).json({
            success: true,
            data: instructorCourses,
            message: "Instructor courses fetched successfully"
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Failed to fetch instructor courses",
            error: error.message
        });
    }
}

// Edit course details
exports.editCourse = async (req, res) => {
    try {
        const { courseId } = req.body;
        const updates = req.body;

        // Remove courseId from updates to avoid updating the ID
        delete updates.courseId;

        // Check if course exists and belongs to the instructor
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }

        // Check if the user is the instructor of this course
        if (course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized to edit this course"
            });
        }
        
        // Handle thumbnail upload if provided
        if (req.files && req.files.thumbnailImage) {
            const thumbnailImage = await uploadImageToCloudinary(
                req.files.thumbnailImage,
                process.env.FOLDER_NAME
            );
            updates.thumbnail = thumbnailImage.secure_url;
        }
        
        // Update the course
        const updatedCourse = await Course.findByIdAndUpdate(
            courseId,
            updates,
            { new: true, runValidators: true }
        )
        .populate("category")
        .populate("instructor")
        .populate({
            path: "courseContent",
            populate: {
                path: "subSection",
            },
        })
        .exec();
        
        return res.status(200).json({
            success: true,
            data: updatedCourse,
            message: "Course updated successfully"
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Failed to update course",
            error: error.message
        });
    }
}

// Delete course
exports.deleteCourse = async (req, res) => {
    try {
        const { courseId } = req.body;
        
        // Check if course exists and belongs to the instructor
        const course = await Course.findById(courseId);
        if (!course) {
            return res.status(404).json({
                success: false,
                message: "Course not found"
            });
        }
        
        // Check if the user is the instructor of this course
        if (course.instructor.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Unauthorized to delete this course"
            });
        }
        
        // Remove course from category
        await Category.findByIdAndUpdate(
            course.category,
            { $pull: { courses: courseId } },
            { new: true }
        );
        
        // Remove course from instructor's courses list
        await User.findByIdAndUpdate(
            req.user.id,
            { $pull: { courses: courseId } },
            { new: true }
        );
        
        // Delete the course
        await Course.findByIdAndDelete(courseId);
        
        return res.status(200).json({
            success: true,
            message: "Course deleted successfully"
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Failed to delete course",
            error: error.message
        });
    }
}

// Get full course details with sections and subsections
exports.getFullCourseDetails = async (req, res) => {
    try {
        const { courseId } = req.body;
        const userId = req.user.id;

        // Get course details with all populated fields
        const courseDetails = await Course.findById(courseId)
            .populate({
                path: "instructor",
                populate: {
                    path: "additionalDetails",
                },
            })
            .populate("category")
            .populate("ratingAndReviews")
            .populate({
                path: "courseContent",
                populate: {
                    path: "subSection",
                },
            })
            .exec();

        if (!courseDetails) {
            return res.status(404).json({
                success: false,
                message: "Course not found",
            });
        }

        // Get course progress for the user
        let courseProgressCount = await CourseProgress.findOne({
            courseID: courseId,
            userId: userId,
        });

        return res.status(200).json({
            success: true,
            data: {
                courseDetails,
                completedVideos: courseProgressCount?.completedVideos || [],
            },
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Failed to get course details",
            error: error.message,
        });
    }
}

// Update course progress
exports.updateCourseProgress = async (req, res) => {
    try {
        const { courseId, subSectionId } = req.body;
        const userId = req.user.id;

        // Validate inputs
        if (!courseId || !subSectionId) {
            return res.status(400).json({
                success: false,
                message: "Course ID and SubSection ID are required",
            });
        }

        // Check if course progress exists
        let courseProgress = await CourseProgress.findOne({
            courseID: courseId,
            userId: userId,
        });

        if (!courseProgress) {
            // Create new course progress
            courseProgress = await CourseProgress.create({
                courseID: courseId,
                userId: userId,
                completedVideos: [subSectionId],
            });
        } else {
            // Check if subsection is already completed
            if (courseProgress.completedVideos.includes(subSectionId)) {
                return res.status(200).json({
                    success: true,
                    message: "Lecture already completed",
                });
            }
            // Add subsection to completed videos
            courseProgress.completedVideos.push(subSectionId);
            await courseProgress.save();
        }

        return res.status(200).json({
            success: true,
            message: "Course progress updated successfully",
            data: courseProgress,
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            success: false,
            message: "Failed to update course progress",
            error: error.message,
        });
    }
}