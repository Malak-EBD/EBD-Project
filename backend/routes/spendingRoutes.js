const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { getSpendingCharts, saveSpendingGoals } = require("../controllers/spendingController");

router.use(authMiddleware);

router.get("/", getSpendingCharts);
router.post("/goals", saveSpendingGoals);

module.exports = router;