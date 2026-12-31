const express = require("express");
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const statsStripController = require("../controllers/statsStrip");

router.get("/", statsStripController.getStatsStrip);
router.put("/", authMiddleware, statsStripController.updateStatsStrip);

module.exports = router;
