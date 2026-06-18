var express = require("express");
var path = require("path");
var cookieParser = require("cookie-parser");
var logger = require("morgan");
var cors = require("cors");

var indexRouter = require("./routes/index");
var usersRouter = require("./routes/users");
var authRouter = require("./routes/auth");
var taskRouter = require("./routes/tasks.js");
var teamsRouter = require("./routes/teams.js");
var projectsRouter = require("./routes/projects.js");
var analyticsRouter = require("./routes/analytics.js");
var chatRouter = require("./routes/chat.js");
var adminRouter = require("./routes/admin.js");

const { default: mongoose } = require("mongoose");

var app = express();

app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// CORS Middleware.
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:5173"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH"],
  }),
);

app.use("/", indexRouter);
app.use("/api/users", usersRouter);
app.use("/api/auth", authRouter);
app.use("/api/tasks", taskRouter);
app.use("/api/teams", teamsRouter);
app.use("/api/projects", projectsRouter);
app.use("/api/analytics", analyticsRouter);
app.use("/api/chat", chatRouter);
app.use("/api/admin", adminRouter);

console.log("FUNCTIONAL STARTING APP FILE.");

mongoose
  .connect("mongodb://127.0.0.1:27017/taskify")
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });

module.exports = app;