// models/Post.js
import mongoose from "mongoose";

const PostSchema = new mongoose.Schema({
  caption: { type: String, required: false },
  images: [
    {
      url: String,
      public_id: String,
    },
  ],
  createdAt: {
    type: Date,
    default: () => new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Karachi" })),
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  likes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
  ],
  likeCount: { type: Number, default: 0 },
  comments: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Comment",
    },
  ],
});

const Post = mongoose.models.Post || mongoose.model("Post", PostSchema);

export default Post;