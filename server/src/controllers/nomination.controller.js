const Nomination = require('../models/Nomination.model');
const Hero = require('../models/Hero.model');
const User = require('../models/User.model');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc Get all nominations
exports.getNominations = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const query = {};
  if (status) query.status = status;

  const total = await Nomination.countDocuments(query);
  const nominations = await Nomination.find(query)
    .populate('nominatedBy', 'username avatar')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.status(200).json(new ApiResponse(200, { nominations, total, pages: Math.ceil(total / limit) }));
});

// @desc Get my nominations
exports.getMyNominations = asyncHandler(async (req, res) => {
  const nominations = await Nomination.find({ nominatedBy: req.user._id }).sort('-createdAt');
  res.status(200).json(new ApiResponse(200, nominations));
});

// @desc Get trending nominations
exports.getTrendingNominations = asyncHandler(async (req, res) => {
  const nominations = await Nomination.find({ status: 'pending' })
    .sort('-upvoteCount')
    .limit(5)
    .populate('nominatedBy', 'username avatar');
  res.status(200).json(new ApiResponse(200, nominations));
});

// @desc Get single nomination
exports.getNomination = asyncHandler(async (req, res) => {
  const nomination = await Nomination.findById(req.params.id)
    .populate('nominatedBy', 'username avatar');
  if (!nomination) throw new ApiError(404, 'Nomination not found');
  res.status(200).json(new ApiResponse(200, nomination));
});

// @desc Create nomination
exports.createNomination = asyncHandler(async (req, res) => {
  const nomination = await Nomination.create({
    ...req.body,
    nominatedBy: req.user._id,
  });

  await User.findByIdAndUpdate(req.user._id, {
    $push: { nominations: nomination._id },
    $inc: { contributionScore: 10 },
  });

  res.status(201).json(new ApiResponse(201, nomination, 'Nomination submitted'));
});

// @desc Update own nomination
exports.updateNomination = asyncHandler(async (req, res) => {
  const nomination = await Nomination.findById(req.params.id);
  if (!nomination) throw new ApiError(404, 'Nomination not found');
  if (nomination.nominatedBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized');
  }
  if (nomination.status !== 'pending') {
    throw new ApiError(400, 'Can only edit pending nominations');
  }

  const updated = await Nomination.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.status(200).json(new ApiResponse(200, updated));
});

// @desc Delete own nomination
exports.deleteNomination = asyncHandler(async (req, res) => {
  const nomination = await Nomination.findById(req.params.id);
  if (!nomination) throw new ApiError(404, 'Nomination not found');
  if (nomination.nominatedBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized');
  }

  await Nomination.findByIdAndDelete(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'Nomination deleted'));
});

// @desc Upvote nomination
exports.upvoteNomination = asyncHandler(async (req, res) => {
  const nomination = await Nomination.findById(req.params.id);
  if (!nomination) throw new ApiError(404, 'Nomination not found');

  const userId = req.user._id;
  const hasUpvoted = nomination.upvotes.includes(userId);

  if (hasUpvoted) {
    nomination.upvotes.pull(userId);
    nomination.upvoteCount -= 1;
  } else {
    nomination.upvotes.push(userId);
    nomination.downvotes.pull(userId);
    nomination.upvoteCount += 1;
  }

  await nomination.save();
  res.status(200).json(new ApiResponse(200, nomination));
});

// @desc Downvote nomination
exports.downvoteNomination = asyncHandler(async (req, res) => {
  const nomination = await Nomination.findById(req.params.id);
  if (!nomination) throw new ApiError(404, 'Nomination not found');

  const userId = req.user._id;
  const hasDownvoted = nomination.downvotes.includes(userId);

  if (hasDownvoted) {
    nomination.downvotes.pull(userId);
  } else {
    nomination.downvotes.push(userId);
    nomination.upvotes.pull(userId);
    if (nomination.upvoteCount > 0) nomination.upvoteCount -= 1;
  }

  await nomination.save();
  res.status(200).json(new ApiResponse(200, nomination));
});

// @desc Update nomination status (Moderator)
exports.updateNominationStatus = asyncHandler(async (req, res) => {
  const { status, moderatorNotes } = req.body;
  const nomination = await Nomination.findByIdAndUpdate(
    req.params.id,
    {
      status,
      moderatorNotes,
      reviewedBy: req.user._id,
      reviewedAt: new Date(),
    },
    { new: true }
  );

  if (!nomination) throw new ApiError(404, 'Nomination not found');

  // If approved, add contribution points
  if (status === 'approved') {
    await User.findByIdAndUpdate(nomination.nominatedBy, {
      $inc: { contributionScore: 25 },
    });
  }

  res.status(200).json(new ApiResponse(200, nomination, `Nomination ${status}`));
});
