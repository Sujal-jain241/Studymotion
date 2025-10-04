const Category = require("../models/Category");

exports.createCategory = async (req, res) => {
	try {
		const { name, description } = req.body;
		if (!name) {
			return res
				.status(400)
				.json({ success: false, message: "All fields are required" });
		}
		const CategorysDetails = await Category.create({
			name: name,
			description: description,
		});
		console.log(CategorysDetails);
		return res.status(200).json({
			success: true,
			message: "Categorys Created Successfully",
		});
	} catch (error) {
		return res.status(500).json({
			success: true,
			message: error.message,
		});
	}
};

exports.showAllCategories = async (req, res) => {
	try {
		const allCategorys = await Category.find({})
			.populate({
				path: "courses",
				match: { status: "Published" }, // Only include published courses
			})
			.exec();
		res.status(200).json({
			success: true,
			data: allCategorys,
		});
	} catch (error) {
		return res.status(500).json({
			success: false,
			message: error.message,
		});
	}
};

//categoryPageDetails 

exports.categoryPageDetails = async (req, res) => {
    try {
            //get categoryId
            const {categoryId} = req.body;
            //get courses for specified categoryId
            const selectedCategory = await Category.findById(categoryId)
                                            .populate({
                                                path: "courses",
                                                populate: {
                                                    path: "instructor",
                                                },
                                            })
                                            .exec();
            //validation
            if(!selectedCategory) {
                return res.status(404).json({
                    success:false,
                    message:'Data Not Found',
                });
            }
            
            // Filter out any null or undefined courses
            selectedCategory.courses = selectedCategory.courses.filter(course => course !== null && course !== undefined);
            
            // Check if there are courses in the selected category
            if (selectedCategory.courses.length === 0) {
                console.log("No courses found in the selected category.")
                // Don't return error, just return empty array
            }

            //get courses for different categories
            const differentCategories = await Category.find({
                                         _id: {$ne: categoryId},
                                         })
                                         .populate({
                                            path: "courses",
                                            populate: {
                                                path: "instructor",
                                            },
                                        })
                                         .exec();

            // Get a different category for the "Top courses in X" section
            let differentCategory = null;
            if (differentCategories.length > 0) {
                // Find a category that has courses
                for (let category of differentCategories) {
                    if (category.courses && category.courses.length > 0) {
                        differentCategory = category;
                        // Filter out null courses
                        differentCategory.courses = differentCategory.courses.filter(course => course !== null && course !== undefined);
                        break;
                    }
                }
            }

            //get top 10 selling courses (most enrolled)
            const allCategories = await Category.find()
                .populate({
                    path: "courses",
                    populate: {
                        path: "instructor",
                    },
                })
                .exec();
            
            const allCourses = allCategories
                .flatMap((category) => category.courses)
                .filter(course => course !== null && course !== undefined);
            
            const mostSellingCourses = allCourses
                .sort((a, b) => (b.studentsEnrolled?.length || 0) - (a.studentsEnrolled?.length || 0))
                .slice(0, 10);

            //return response
            return res.status(200).json({
                success:true,
                data: {
                    selectedCategory,
                    differentCategory,
                    mostSellingCourses,
                },
            });

    }
    catch(error ) {
        console.log(error);
        return res.status(500).json({
            success:false,
            message:error.message,
        });
    }
}