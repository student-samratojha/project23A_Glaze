const jwt = require("jsonwebtoken");
const userModel = require("../db/models/user.model");

/**
 * Middleware to verify if the user is authenticated.
 * Handles silent token refresh if accessToken is expired but refreshToken is valid.
 */
const isAuthenticate = async (req, res, next) => {
  try {
    const accessToken = req.cookies?.accessToken;
    const refreshToken = req.cookies?.refreshToken;

    if (!accessToken && !refreshToken) {
      return res.redirect("/auth/login?error=Please_Login_First");
    }

    try {
      // 1. Try to verify Access Token
      if (accessToken) {
        const decoded = jwt.verify(accessToken, process.env.ACCESS_TOKEN_SECRET);
        req.user = decoded;
        return next();
      }
    } catch (err) {
      // Access token expired, move to refresh logic
      console.log("Access token expired, checking refresh token...");
    }

    // 2. If Access Token failed/missing, check Refresh Token
    if (!refreshToken) {
      return res.redirect("/auth/login?error=Session_Expired");
    }

    const decodedRefresh = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    const user = await userModel.findById(decodedRefresh._id);

    if (!user || user.isDeleted) {
      throw new Error("User not found or deleted");
    }

    // 3. Generate new Access Token (Silent Refresh)
    const newAccessToken = jwt.sign(
      { _id: user._id, role: user.role, name: user.name, email: user.email },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: "15m" },
    );
    res.cookie("accessToken", newAccessToken, { httpOnly: true });

    req.user = {
      _id: user._id,
      role: user.role,
      name: user.name,
      email: user.email,
    };
    next();
  } catch (err) {
    res.clearCookie("accessToken");
    res.clearCookie("refreshToken");
    return res.redirect("/auth/login?error=Invalid_Session");
  }
};

/**
 * Middleware to authorize users with the 'admin' role.
 */
const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    return next();
  }
  return res.status(403).send("Access Denied: Admin privileges required.");
};

/**
 * Middleware to authorize users with the 'user' role.
 */
const isUser = (req, res, next) => {
  if (req.user && req.user.role === "user") {
    return next();
  }
  return res.status(403).send("Access Denied: User account required.");
};

const isInstructor = (req, res, next) => {
  if (req.user && req.user.role === "instructor") {
    return next();
  }
  return res.status(403).send("Access Denied: Instructor account required.");
};

module.exports = { isAuthenticate, isAdmin, isInstructor, isUser };
