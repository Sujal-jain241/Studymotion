// server/middlewares/multer.js
const multer = require("multer");

// store uploaded files in memory
const storage = multer.memoryStorage();
const upload = multer({ storage });

module.exports = upload;
