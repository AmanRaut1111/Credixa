const express = require("express");
const accountModel = require("../models/account.model");
const transactionModel = require("../models/transaction.model");
const ledgerModel = require("../models/leadger.model");
const mongoose = require("mongoose");

const createTransactionController = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { idempotencyKey, fromAccountId, toAccountId, amount } = req.body;

    if (!idempotencyKey || !fromAccountId || !toAccountId || !amount) {
      return res.status(400).json({
        message: "Missing required fields",
        status: "false",
        statusCode: 400,
      });
    }

    const fromuseraccount = await accountModel.findOne({ _id: fromAccountId });
    const toUserAccount = await accountModel.findOne({ _id: toAccountId });

    if (!fromuseraccount || !toUserAccount) {
      return res.status(404).json({ message: "Account not found" });
    }

    const isTransactionAlreadyExists = await transactionModel.findOne({
      idempotencyKey,
    });

    if (isTransactionAlreadyExists) {
      return res.status(409).json({
        message: "Transaction with the same idempotency key already exists",
        status: "false",
        statusCode: 409,
      });
    }

    /* ================= START TRANSACTION ================= */

    await session.startTransaction();

    try {
      /* ===== CREATE TRANSACTION (FIXED) ===== */
      const txnArr = await transactionModel.create(
        [
          {
            fromAccountId,
            toAccountId,
            amount,
            idempotencyKey,
            status: "PENDING",
          },
        ],
        { session },
      );

      const transaction = txnArr[0];

      /* ===== LEDGER ENTRIES ===== */
      await ledgerModel.create(
        [
          {
            accountId: fromAccountId,
            amount,
            transaction: transaction._id,
            type: "DEBIT",
          },
        ],
        { session },
      );

      await ledgerModel.create(
        [
          {
            accountId: toAccountId,
            amount,
            transaction: transaction._id,
            type: "CREDIT",
          },
        ],
        { session },
      );

      /* ===== COMPLETE TRANSACTION ===== */
      transaction.status = "COMPLETED";
      await transaction.save({ session });

      await session.commitTransaction();

      res.status(201).json({
        statusCode: 201,
        message: "Transaction completed successfully...!",
        status: "true",
      });
    } catch (err) {
      await session.abortTransaction();
      throw err;
    }
  } catch (error) {
    console.log(error);
    res.status(500).json({
      statusCode: 500,
      message: "Internal Server Error",
      status: "false",
    });
  } finally {
    session.endSession();
  }
};

const initalFundTransferController = async (req, res) => {
  try {
    const { toAccountId, amount, idempotencyKey } = req.body;

    console.log(toAccountId, amount);

    if (!toAccountId || !amount || !idempotencyKey) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const toUserAccount = await accountModel.findOne({ _id: toAccountId });

    if (!toUserAccount) {
      return res.status(404).json({ message: "Account not found" });
    }

    const fromUserAccount = await accountModel.findOne({
      userId: req.user._id,
    });

    if (!fromUserAccount) {
      return res.status(404).json({ message: "System account not found" });
    }

    const session = await mongoose.startSession();
    session.startTransaction();

    const trasaction = new transactionModel({
      fromAccountId: fromUserAccount._id,
      toAccountId,
      amount,
      idempotencyKey,
      status: "PENDING",
    });

    console.log(trasaction);

    const debitLedgerEntry = await ledgerModel.create(
      [
        {
          accountId: fromUserAccount._id,
          amount,
          transaction: trasaction._id,
          type: "DEBIT",
        },
      ],
      { session },
    );

    console.log(debitLedgerEntry, "Debittttttttt");

    const creditLedgerEntry = await ledgerModel.create(
      [
        {
          accountId: toAccountId,
          amount,
          transaction: trasaction._id,
          type: "CREDIT",
        },
      ],
      { session },
    );

    trasaction.status = "COMPLETED";
    await trasaction.save({ session });
    await session.commitTransaction();
    session.endSession();

    res.status(201).json({
      statusCode: 201,
      message: "Initial fund transfer completed successfully...!",
      status: "true",
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      statusCode: 500,
      message: "Internal Server Error",
      status: "false",
    });
  }
};

module.exports = { createTransactionController, initalFundTransferController };
