const express = require("express");
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const programmeHeadController = require("../controllers/programmeHeadAndText");

router.get("/", programmeHeadController.getProgrammeHeadAndText);
router.put("/", authMiddleware, programmeHeadController.updateProgrammeHeadAndText);

module.exports = router;
