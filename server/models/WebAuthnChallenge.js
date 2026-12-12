const mongoose = require('mongoose');

const webAuthnChallengeSchema = new mongoose.Schema(
  {
    nonce: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    challenge: {
      type: String,
      required: true,
    },
    purpose: {
      type: String,
      enum: ['register', 'authenticate'],
      required: true,
    },
    scope: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    rpID: {
      type: String,
      required: true,
    },
    expectedOrigin: {
      type: String,
      required: true,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Automatically purge expired challenges
webAuthnChallengeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('WebAuthnChallenge', webAuthnChallengeSchema);
