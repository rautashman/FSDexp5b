const crypto = require('crypto');
const mongoose = require('mongoose');

const emailRegex = /^\S+@\S+\.\S+$/;
const ttlSeconds = Number(process.env.TTL_SECONDS || 3600);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'name is required'],
      minlength: [3, 'name must be at least 3 characters'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [emailRegex, 'email format is invalid']
    },
    age: {
      type: Number,
      min: [0, 'age cannot be below 0'],
      max: [120, 'age cannot be above 120']
    },
    hobbies: {
      type: [String],
      default: []
    },
    bio: {
      type: String,
      default: ''
    },
    userId: {
      type: String,
      unique: true,
      default: () => crypto.randomUUID(),
      immutable: true
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    versionKey: false
  }
);

// Required indexes in the assignment.
userSchema.index({ name: 1 });
userSchema.index({ email: 1, age: 1 });
userSchema.index({ hobbies: 1 });
userSchema.index({ bio: 'text' });
userSchema.index({ userId: 'hashed' });
userSchema.index({ createdAt: 1 }, { expireAfterSeconds: ttlSeconds });

module.exports = mongoose.model('User', userSchema);
