const router = require("express").Router();
const { getQuiz } = require("../controllers/quizController");
const auth = require("../middleware/authMiddleware");

router.get("/", auth, getQuiz);

module.exports = router;