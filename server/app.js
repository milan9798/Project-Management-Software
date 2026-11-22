
// const express = require("express");
// const cors = require("cors");

// const authRoutes = require("./routes/authRoutes");
// const projectRoutes = require("./routes/projectRoutes");
// const financeRoutes = require("./routes/financeRoutes");
// const designBOMRoutes = require("./routes/designBOMRoutes");
// const dispatchRoutes = require("./routes/dispatchRoutes");
// const workflowRoutes = require("./routes/workflowRoute");


// const app = express();

// app.use(cors());
// app.use(express.json());

// app.get("/", (req, res) => {
//   res.json({
//     message: "Project Management API is running",
//   });
// });

// app.use("/api/auth", authRoutes);
// app.use("/api/projects", projectRoutes);
// app.use("/api/finance", financeRoutes);
// app.use("/api/design-bom", designBOMRoutes);
// app.use("/api/dispatches", dispatchRoutes);
// app.use("/api/workflow", workflowRoutes);


// module.exports = app;












const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const projectRoutes = require("./routes/projectRoutes");
const financeRoutes = require("./routes/financeRoutes");
const designBOMRoutes = require("./routes/designBOMRoutes");
const dispatchRoutes = require("./routes/dispatchRoutes");
const workflowRoutes = require("./routes/workflowRoute");
const userRoutes = require("./routes/userRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Project Management API is running",
  });
});

// Existing API Routes

app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/finance", financeRoutes);
app.use("/api/design-bom", designBOMRoutes);
app.use("/api/dispatches", dispatchRoutes);
app.use("/api/workflow", workflowRoutes);

// User Management API Route

app.use("/api/users", userRoutes);

module.exports = app;
