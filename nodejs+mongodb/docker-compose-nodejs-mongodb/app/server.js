require("dotenv").config();
const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const { authAdminChecker, authChecker, login } = require("./app/config/auth");

const { mongoose, url, User } = require("./app/models"); // <— consistent import

const app = express();

app.use(express.static("public"));
app.use(cors({ origin: "http://localhost:8081" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Connect to Mongo
mongoose
  .connect(url, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("Connected to the database!"))
  .catch((err) => {
    console.error("Cannot connect to the database!", err);
    process.exit(1);
  });

app.get("/register", (req, res) => {
  res.sendFile(__dirname + "/public/register.html");
});

app.post("/register", async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    // User is a constructor/model
    const doc = new User({ name, email, password });
    await doc.save();
    console.log("Saved to database");
    res.sendFile(__dirname + "/public/login.html");
  } catch (err) {
    next(err);
  }
});

app.post("/login", async (req, res, next) => {
  try {
    const userEmail = req.body.login_email 
    const userPassword = req.body.login_password
    const isLoggedIn = await login(userEmail, userPassword, res);
    if(isLoggedIn) {
      res.redirect("/home");
    } else {
      res.send("Login Failed");
    }

  } catch (err) {
    next(err);
  }
});

app.get("/login", (req, res) => {
  res.sendFile(__dirname + "/public/login.html");
});

app.get("/home", (req, res) => {
  res.sendFile(__dirname + "/public/home.html");
});

app.get("/update", authChecker, (req, res) => {
  res.sendFile(__dirname + "/public/updateUser.html");
});

app.get("/delete", authChecker, (req, res) => {
  res.sendFile(__dirname + "/public/deleteUser.html");
});

app.post("/delete", authChecker, async (req, res, next) => {
  try {
    const { delete_email, delete_password } = req.body;
    const deletedUser = await User.findOneAndDelete({
      email: delete_email,
      password: delete_password
    });
    res.send(deletedUser ? "User deleted" : "Oops, something went wrong");
  } catch (err) {
    next(err);
  }
});

app.post("/update", authChecker, async (req, res, next) => {
  try {
    const { old_name, new_name } = req.body;
    const updated = await User.findOneAndUpdate({ name: old_name }, { name: new_name });
    res.send(updated ? "Username updated" : "Oops, something went wrong");
  } catch (err) {
    next(err);
  }
});

app.get("/admin", authAdminChecker, (req, res) => {
  res.sendFile(__dirname + "/public/admin.html");
});

app.post("/upload", authAdminChecker, (req, res) => {
  if (!req.files || !req.files.file) return res.status(400).send("No file uploaded");
  const file = req.files.file;
  const uploadPath = __dirname + "/uploads/" + file.name;
  file.mv(uploadPath, (err) => {
    if (err) return res.status(500).send(err);
    res.send("File uploaded!");
  });
});
app.post("/sum", authAdminChecker, (req, res) => {
    const sum = eval(req.body.num);
    res.send(`Sum is: ${JSON.stringify(sum)}`);
});
// basic error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send("Server error");
});

const PORT = process.env.NODE_DOCKER_PORT || 8080;
app.listen(PORT, () => console.log(`app is running on port ${PORT}.`));
