const accountModel = require("../models/account.model");
const mongoose = require("mongoose");

const creatreAccountController = async (req, res) => {
  try {
    const user = req.user;

    const accountData = await accountModel({
      userId: user._id,
    });
    const data = await accountData.save();
    res.status(201).json({
      statusCode: 201,
      message: "Account created successfully...!",
      status: "true",
      data,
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

const getUserAccounContController = async (req, res) => {
  try {
    const account = await accountModel.findOne({ userId: req.user._id });
    if (!account) {
      return res.status(404).json({
        statusCode: 404,
        message: "Account not found",
        status: "false",
      });
    }
    res.status(200).json({
      statusCode: 200,
      message: "Account details fetched successfully...!",
      status: "true",
      data: account,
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

const getAccountBalanceController = async (req, res) => {
  try {
    const { accountId } = req.params;
    const userId = req.user._id;

    if (!mongoose.Types.ObjectId.isValid(accountId)) {
      return res.status(400).json({
        statusCode: 400,
        message: "Invalid account id",
        status: false,
      });
    }

    const account = await accountModel.findOne({
      _id: accountId,
      userId,
    });

    if (!account) {
      return res.status(404).json({
        statusCode: 404,
        message: "Account not found",
        status: false,
      });
    }

    const balance = await account.getBalance();

    return res.status(200).json({
      statusCode: 200,
      message: "Account balance fetched successfully",
      status: true,
      data: { balance },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      statusCode: 500,
      message: "Internal Server Error",
      status: false,
    });
  }
};

module.exports = {
  creatreAccountController,
  getUserAccounContController,
  getAccountBalanceController,
};
