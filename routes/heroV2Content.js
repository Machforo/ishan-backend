const express = require("express");
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const heroV2Controller = require("../controllers/heroV2Content");

router.get("/", heroV2Controller.getHeroV2Content);
router.put("/", authMiddleware, heroV2Controller.updateHeroV2Content);

module.exports = router;
