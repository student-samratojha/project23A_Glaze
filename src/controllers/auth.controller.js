const auditLog = require("../middleware/audit.helper");
const userModel = require("../db/models/user.model");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

async function getRegister(req, res) {
  try {
    res.render("register");
  } catch (err) {
    console.log(err);
  }
}

async function postRegister(req, res) {
  try {
    const { name, email, password } = req.body;
    const user = await userModel.findOne({ email });
    if (user) {
      await auditLog(req, user, "Register Failed-User already exists");
      return res.status(400).json({ message: "User already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new userModel({ name, email, password: hashedPassword });
    await newUser.save();
    await auditLog(req, user, "Register Successfull");
    res.redirect("/auth/login?register=success");
  } catch (err) {
    console.log(err);
  }
}


async function generateRefreshToken(user) {
  try {
    const payload = {
      _id: user._id,
      role: user.role,
      name: user.name,
      email: user.email,
    };

    const refreshToken = jwt.sign(payload, process.env.REFRESH_TOKEN_SECRET, {
      expiresIn: "15d",
    });

    return refreshToken;
  } catch (error) {
    console.log("Error generating refresh token:", error);
    throw error;
  }
}

async function generateAccessToken(user) {
  try {
    const payload = {
      _id: user._id,
      role: user.role,
      name: user.name,
      email: user.email,
    };
    const accessToken = jwt.sign(payload, process.env.ACCESS_TOKEN_SECRET, {
      expiresIn: "15m",
    });
    return accessToken;
  } catch (error) {
    console.log("Error generating access token:", error);
    throw error;
  }
}

async function getLogin(req, res) {
  try {
    res.render("login");
  } catch (err) {
    console.log(err);
  }
}

async function postLogin(req, res) {
  try {
    const { email, password } = req.body;
    const user = await userModel.findOne({ email });
    if (!user) {
      await auditLog(req, user, "Login Failed-User not found");
      return res.status(400).json({ message: "User not found" });
    }
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      await auditLog(req, user, "Login Failed-Invalid password");
      return res.status(400).json({ message: "Invalid password" });
    }
    const accessToken = await generateAccessToken(user);
    const refreshToken = await generateRefreshToken(user);

    // Setting tokens in cookies so middleware can access them
    res.cookie("accessToken", accessToken, { httpOnly: true });
    res.cookie("refreshToken", refreshToken, { httpOnly: true });

    await auditLog(req, user, "Login Successfull");
    res.redirect(`/secure/${user.role}?Welcome_Sir`);
  } catch (err) {
    console.log(err);
    res.redirect("/auth/login?error_sir");
  }
}

async function getLogout(req, res) {
  try {
    res.clearCookie("refreshToken");
    res.clearCookie("accessToken");
    await auditLog(req, null, "Logout Successfull");
    res.redirect("/auth/login?Logout_Sir");
  } catch (err) {
    console.log(err);
  }
}

async function getRefreshToken(req, res) {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({ message: "Refresh token not found" });
    }
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    const user = await userModel.findById(decoded._id);
    if (!user) {
      return res.status(401).send("Invalid refresh token");
    }
    const accessToken = await generateAccessToken(user);
    res.json({ accessToken });
  } catch (err) {
    console.log(err);
    res.send("error_sir");
  }
}
module.exports = {
  getRegister,
  postRegister,
  generateRefreshToken,
  generateAccessToken,
  getLogin,
  postLogin,
  getLogout,
  getRefreshToken,
};
