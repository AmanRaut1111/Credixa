const userModel = require("../models/user.model");
const tokenBlacklistModel = require("../models/blackList.model");
const jwt = require("jsonwebtoken");
const sendEmail = require("../services/sendEmail");

const userRegisterController = async (req, res) => {
  try {
    const { email, password, name } = req.body;
    const user = new userModel({
      name: name,
      email,
      password,
    });

    const checkUserExist = await userModel.findOne({ email });
    if (checkUserExist) {
      return res.status(400).json({
        statusCode: 400,
        message: "User already exists",
        status: "false",
      });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET_KEY, {
      expiresIn: "1h",
    });

    res.cookie("token", token);
    const data = await user.save();
    res.status(201).json({
      statusCode: 201,
      message: "User registered successfully...!",
      status: "true",

      data,
    });
  } catch (error) {
    res.status(500).json({
      statusCode: 500,
      message: "Internal Server Error",
      status: "false",
    });
    console.log(error);
  }
};

const userLoginController = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email }).select("+password");
    if (!user) {
      return res.status(400).json({
        statusCode: 400,
        message: "Invalid email or password",
        status: "false",
      });
    }
    const checkValidPassword = await user.comparePassword(password);
    if (!checkValidPassword) {
      return res.status(400).json({
        statusCode: 400,
        message: "Invalid email or password",
        status: "false",
      });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET_KEY, {
      expiresIn: process.env.JWT_EXPIRES_IN,
    });

    res.cookie("token", token);
    const data = await user.save();
    res.status(200).json({
      statusCode: 200,
      message: "User logged in successfully...!",
      status: "true",

      data,
    });

    await sendEmail({
      email: user.email,
      subject: "Login Alert 🚨",
      html: `
        <h2>Hello ${user.name}</h2>
        <p>You have successfully logged in.</p>
        <p>If this was not you, please reset your password immediately.</p>
      `,
    });
  } catch (error) {
    res.status(500).json({
      statusCode: 500,
      message: "Internal Server Error",
      status: "false",
    });
    console.log(error);
  }
};

const userLogoutController = async (req, res) => {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res
      .status(401)
      .json({ message: "Unauthorized", status: "false", statusCode: 401 });
  }
  try {
    await tokenBlacklistModel.create({ token });
    res.clearCookie("token");

    res.status(200).json({
      statusCode: 200,
      message: "User logged out successfully...!",
      status: "true",
    });
  } catch (error) {
    res.status(500).json({
      statusCode: 500,
      message: "Internal Server Error",
      status: "false",
    });
    console.log(error);
  }
};

module.exports = {
  userRegisterController,
  userLoginController,
  userLogoutController,
};
