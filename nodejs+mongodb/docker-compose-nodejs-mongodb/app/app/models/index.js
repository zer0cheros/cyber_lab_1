const dbConfig = require("../config/db.config.js");
const mongoose = require("mongoose");

mongoose.Promise = global.Promise;

const userSchema = new mongoose.Schema({
  name: String,
  email: String,
  password: String
});

// Conventional singular name; Mongoose model is a constructor
const User = mongoose.model("User", userSchema, "users");

module.exports = {
  mongoose,
  url: dbConfig.url,
  User
};
