const express = require("express");
const { authMiddleware } = require("../middleware/auth.middleware");
const {
  createTransactionController,
  initalFundTransferController,
} = require("../controller/transaction.controller");

const transctionRouter = express.Router();

transctionRouter.post("/", authMiddleware, createTransactionController);
transctionRouter.post(
  "/system/initial-fund",
  authMiddleware,
  initalFundTransferController,
);

module.exports = transctionRouter;
