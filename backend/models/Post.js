
import mongoose from "mongoose";

const postSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    text: {
      type: String,
      trim: true,
      maxlength: 2000
    },

    image: {
      type: String,
      default: ""
    },

    likes: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User"
        },
        username: {
          type: String,
          required: true
        }
      }
    ],

    comments: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User"
        },
        username: {
          type: String,
          required: true
        },
        text: {
          type: String,
          required: true,
          trim: true,
          maxlength: 1000
        },
        createdAt: {
          type: Date,
          default: Date.now
        }
      }
    ]
  },
  {
    timestamps: true
  }
);

postSchema.pre("validate", function () {
  if (!this.text && !this.image) {
    this.invalidate("text", "A post must contain text or an image.");
  }
});

const Post = mongoose.model("Post", postSchema);

export default Post;
