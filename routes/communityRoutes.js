const express = require("express");
const CommunityPost = require("../models/CommunityPost");
const { authRequired, requireRole } = require("../middleware/authMiddleware");

const router = express.Router();
router.use(authRequired);

// Get latest posts
router.get("/", async (req, res) => {
  try {
    const posts = await CommunityPost.find().sort({ createdAt: -1 }).limit(100);
    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch posts", error: error.message });
  }
});

// Create post
router.post("/", requireRole("admin"), async (req, res) => {
  try {
    const { author, message, tags } = req.body;
    const post = new CommunityPost({
      author,
      message,
      tags: Array.isArray(tags) ? tags : [],
    });
    await post.save();
    res.status(201).json(post);
  } catch (error) {
    res.status(400).json({ message: "Failed to create post", error: error.message });
  }
});

// Update post
router.put("/:id", requireRole("admin"), async (req, res) => {
  try {
    const updatedPost = await CommunityPost.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedPost) {
      return res.status(404).json({ message: "Post not found" });
    }

    res.json(updatedPost);
  } catch (error) {
    res.status(400).json({ message: "Failed to update post", error: error.message });
  }
});

// Delete post
router.delete("/:id", requireRole("admin"), async (req, res) => {
  try {
    const deletedPost = await CommunityPost.findByIdAndDelete(req.params.id);

    if (!deletedPost) {
      return res.status(404).json({ message: "Post not found" });
    }

    res.json({ message: "Post deleted" });
  } catch (error) {
    res.status(400).json({ message: "Failed to delete post", error: error.message });
  }
});

module.exports = router;
