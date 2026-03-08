const mongoose = require('mongoose');

const nominationSchema = new mongoose.Schema(
  {
    heroName: {
      type: String,
      required: [true, 'Hero name is required'],
      trim: true,
    },
    birthYear: Number,
    country: String,
    field: String,
    whyUnsung: {
      type: String,
      required: [true, 'Justification is required'],
      minlength: [100, 'Must be at least 100 characters'],
    },
    sources: [String],
    photoUrl: String,
    nominatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'under_review', 'approved', 'rejected'],
      default: 'pending',
    },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    downvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    upvoteCount: { type: Number, default: 0 },
    moderatorNotes: String,
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,
    linkedHero: { type: mongoose.Schema.Types.ObjectId, ref: 'Hero' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Nomination', nominationSchema);
