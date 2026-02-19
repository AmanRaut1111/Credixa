const express = require("express");
const { authMiddleware } = require("../middleware/auth.middleware");
const {
  creatreAccountController,
  getUserAccounContController,
  getAccountBalanceController,
} = require("../controller/account.controller");
const router = express.Router();

router.post("/create", authMiddleware, creatreAccountController);
router.get("/get", authMiddleware, getUserAccounContController);
router.get("/balance/:accountId", authMiddleware, getAccountBalanceController);
module.exports = router;
