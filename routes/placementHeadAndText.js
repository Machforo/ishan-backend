const express = require("express");
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const placementHeadController = require("../controllers/placementHeadAndText");

router.get("/", placementHeadController.getPlacementHeadAndText);
router.put("/", authMiddleware, placementHeadController.updatePlacementHeadAndText);

module.exports = router;
