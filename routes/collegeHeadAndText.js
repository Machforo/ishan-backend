const express = require("express");
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const collegeHeadController = require("../controllers/collegeHeadAndText");

router.get("/", collegeHeadController.getCollegeHeadAndText);
router.put("/", authMiddleware, collegeHeadController.updateCollegeHeadAndText);

module.exports = router;
