const express = require("express");
const app = express();
require("dotenv").config();
const authRoutes = require("./routes/auth.routes");
const secureRoutes = require("./routes/secure.routes");
const courseRoutes = require("./routes/course.routes");
const contentRoutes = require("./routes/content.routes");

const connect = require("./db/db");
const path = require("path");
const cookieParser = require("cookie-parser");
connect();
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.set("view engine", "ejs");
app.use(express.static(path.join(__dirname, "public")));
app.use("/auth", authRoutes);
app.use("/secure", secureRoutes);
app.use("/course", courseRoutes);
app.use("/content", contentRoutes);
app.get("/", (req, res) => {
  res.render("index");
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send("Something went wrong!");
});

module.exports = app;
