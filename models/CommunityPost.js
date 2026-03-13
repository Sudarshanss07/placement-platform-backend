const mongoose = require("mongoose");

const communityPostSchema = new mongoose.Schema(
  {
    author: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    tags: [{ type: String, trim: true }],
  },
  { timestamps: true }
);

module.exports = mongoose.model("CommunityPost", communityPostSchema);
