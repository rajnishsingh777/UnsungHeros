const mongoose = require('mongoose');
const slugify = require('slugify');

const heroSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Hero name is required'],
      trim: true,
      index: true,
    },
    slug: {
      type: String,
      unique: true,
    },
    tagline: {
      type: String,
      maxlength: 120,
    },
    biography: {
      type: String,
      required: [true, 'Biography is required'],
    },
    shortBio: {
      type: String,
      maxlength: 500,
    },
    birthYear: {
      type: Number,
      required: [true, 'Birth year is required'],
    },
    deathYear: {
      type: Number,
      default: null,
    },
    birthPlace: String,
    country: {
      type: String,
      required: [true, 'Country is required'],
      index: true,
    },
    coordinates: {
      lat: Number,
      lng: Number,
    },
    field: {
      type: String,
      enum: [
        'Science', 'Art', 'Politics', 'Literature',
        'Sports', 'Tech', 'Activism', 'Music',
        'Medicine', 'Law', 'Education', 'Business',
      ],
      required: true,
      index: true,
    },
    era: {
      type: String,
      enum: [
        'Ancient', 'Medieval', 'Renaissance',
        'Industrial', 'Early Modern', 'Modern', 'Contemporary',
      ],
      required: true,
      index: true,
    },
    century: {
      type: Number,
      index: true,
    },
    images: {
      portrait: { type: String, default: '' },
      banner: { type: String, default: '' },
      gallery: [String],
    },
    quotes: [
      {
        text: String,
        source: String,
      },
    ],
    achievements: [
      {
        title: String,
        year: Number,
        description: String,
      },
    ],
    tags: {
      type: [String],
      index: true,
    },
    sources: [
      {
        title: String,
        url: String,
      },
    ],
    relatedHeroes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Hero' }],
    lifeTimeline: [
      {
        year: Number,
        event: String,
      },
    ],
    funFacts: [String],
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved',
      index: true,
    },
    isUnsungScore: {
      type: Number,
      min: 1,
      max: 100,
      default: 50,
    },
    viewCount: { type: Number, default: 0 },
    voteCount: { type: Number, default: 0 },
    reactionCounts: {
      inspiring: { type: Number, default: 0 },
      groundbreaking: { type: Number, default: 0 },
      badass: { type: Number, default: 0 },
      peaceful: { type: Number, default: 0 },
      didntKnow: { type: Number, default: 0 },
    },
    bookmarkCount: { type: Number, default: 0 },
    nominatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    aiGenerated: { type: Boolean, default: false },
  },
  { timestamps: true }
);

// Auto-generate slug from name
heroSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  // Auto-compute century from birthYear
  if (this.birthYear) {
    this.century = Math.ceil(this.birthYear / 100);
  }
  next();
});

// Text index for search
heroSchema.index({ name: 'text', biography: 'text', shortBio: 'text', tags: 'text' });

module.exports = mongoose.model('Hero', heroSchema);
