require("dotenv").config();
const express = require("express");
const app = express();
const mongoose = require("mongoose");

const PORT = process.env.PORT || 3456;

const authRouter = require("./routes/auth");
const employerRouter = require("./routes/employer");
const jobRouter = require("./routes/job");
const applicationRouter = require("./routes/application");

app.use(express.json());

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/employer", employerRouter);
app.use("/api/v1/job", jobRouter);
app.use("/api/v1/applications", applicationRouter);

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

mongoose
  .connect(process.env.MONGODB_URL)
  .then(() => {
    console.log("Connected to Database");
    app.listen(PORT, () => {
      console.log(`Running on PORT: ${PORT}`);
    });
  })
  .catch((error) => {
    console.log("Error connecting to database", error.message);
  });
