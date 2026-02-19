const accountModel = require("../models/account.model");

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
    const account = await accountModel.findOne({
      _id: accountId,
      userId: req.user._id,
    });
    if (!account) {
      return res.status(404).json({
        statusCode: 404,
        message: "Account not found",
        status: "false",
      });
    }

    const balace = await account.getBalance();
    res.status(200).json({
      statusCode: 200,
      message: "Account balance fetched successfully...!",
      status: "true",
      data: { balance: balace },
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

module.exports = {
  creatreAccountController,
  getUserAccounContController,
  getAccountBalanceController,
};
