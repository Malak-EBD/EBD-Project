const router = require("express").Router();
const auth = require("../middleware/authMiddleware");
const { setBudget, getBudgetSummary } = require("../controllers/BudgetController");

router.use(auth);
router.post("/", setBudget);
router.get("/:month", getBudgetSummary);

module.exports = router;