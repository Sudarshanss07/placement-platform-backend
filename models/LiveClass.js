const mongoose = require("mongoose");

const LiveClassSchema = new mongoose.Schema({
  title: String,
  trainer: String,
  time: String,
  status: String
});

module.exports = mongoose.model("LiveClass", LiveClassSchema);