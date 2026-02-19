const userModel = require("../models/user.model");
const jwt = require("jsonwebtoken");

const authMiddleware = async (req, res, next) => {
  try {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
    if (!token) {
      return res
        .status(401)
        .json({ message: "Unauthorized", status: "false", statusCode: 401 });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

    console.log(decoded);

    const user = await userModel.findById(decoded.userId);
    if (!user) {
      return res
        .status(401)
        .json({ message: "Unauthorized", status: "false", statusCode: 401 });
    }

    req.user = user;
    next();
  } catch (error) {
    console.log(error);

    res.status(500).json({ message: "Internal server error" });
  }
};

const authSystemUserMiddleware = async (req, res, next) => {
  const token = req.cookies.token || req.headers.authorization?.split(" ")[1];
  if (!token) {
    return res
      .status(401)
      .json({ message: "Unauthorized", status: "false", statusCode: 401 });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    const user = await userModel
      .findById(decoded.userId)
      .select("+sysytemUser");
    if (!user || !user.sysytemUser) {
      return res
        .status(403)
        .json({ message: "Forbidden: System user access required" });
    }
    req.user = user;
    next();

    console.log(decoded);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  authMiddleware,
  authSystemUserMiddleware,
};
