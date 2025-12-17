const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    hiveUsername: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    displayName: {
      type: String,
      trim: true,
    },
    profileImage: {
      type: String,
    },
    reputation: {
      type: Number,
      default: 0,
    },
    lastLogin: {
      type: Date,
      default: Date.now,
    },
    // Game progress data
    gameProgress: {
      level: { type: Number, default: 1 },
      score: { type: Number, default: 0 },
      achievements: [String],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('User', userSchema);
