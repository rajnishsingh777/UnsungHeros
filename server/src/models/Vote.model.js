const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    hero: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Hero',
      required: true,
    },
    reactionType: {
      type: String,
      enum: ['inspiring', 'groundbreaking', 'badass', 'peaceful', 'didntKnow'],
    },
    pollVote: {
      pollId: String,
      chosenHero: { type: mongoose.Schema.Types.ObjectId, ref: 'Hero' },
    },
  },
  { timestamps: true }
);

// Compound unique index to prevent duplicate reactions
voteSchema.index({ user: 1, hero: 1, reactionType: 1 }, { unique: true });

module.exports = mongoose.model('Vote', voteSchema);
