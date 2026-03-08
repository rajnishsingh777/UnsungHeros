const User = require('../models/User.model');
const Bookmark = require('../models/Bookmark.model');
const Hero = require('../models/Hero.model');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc Add bookmark
exports.addBookmark = asyncHandler(async (req, res) => {
  const existing = await Bookmark.findOne({ user: req.user._id, hero: req.params.heroId });
  if (existing) throw new ApiError(400, 'Already bookmarked');

  await Bookmark.create({ user: req.user._id, hero: req.params.heroId });
  await Hero.findByIdAndUpdate(req.params.heroId, { $inc: { bookmarkCount: 1 } });
  await User.findByIdAndUpdate(req.user._id, { $addToSet: { bookmarks: req.params.heroId } });

  res.status(201).json(new ApiResponse(201, null, 'Bookmarked'));
});

// @desc Remove bookmark
exports.removeBookmark = asyncHandler(async (req, res) => {
  const bookmark = await Bookmark.findOneAndDelete({ user: req.user._id, hero: req.params.heroId });
  if (!bookmark) throw new ApiError(404, 'Bookmark not found');

  await Hero.findByIdAndUpdate(req.params.heroId, { $inc: { bookmarkCount: -1 } });
  await User.findByIdAndUpdate(req.user._id, { $pull: { bookmarks: req.params.heroId } });

  res.status(200).json(new ApiResponse(200, null, 'Bookmark removed'));
});

// @desc Get user bookmarks
exports.getBookmarks = asyncHandler(async (req, res) => {
  const bookmarks = await Bookmark.find({ user: req.user._id })
    .populate('hero', 'name slug tagline field era country images.portrait birthYear deathYear')
    .sort('-createdAt');

  const heroes = bookmarks.map((b) => b.hero);
  res.status(200).json(new ApiResponse(200, heroes));
});

// @desc Get public user profile
exports.getUserProfile = asyncHandler(async (req, res) => {
  const user = await User.findOne({ username: req.params.username })
    .select('username avatar bio contributionScore badges createdAt');
  if (!user) throw new ApiError(404, 'User not found');
  res.status(200).json(new ApiResponse(200, user));
});

// @desc Update profile
exports.updateProfile = asyncHandler(async (req, res) => {
  const { bio, avatar } = req.body;
  const user = await User.findByIdAndUpdate(
    req.user._id,
    { bio, avatar },
    { new: true, runValidators: true }
  ).select('-password -refreshToken');

  res.status(200).json(new ApiResponse(200, user, 'Profile updated'));
});

// @desc Change password
exports.changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+password');

  if (!(await user.comparePassword(currentPassword))) {
    throw new ApiError(400, 'Current password is incorrect');
  }

  user.password = newPassword;
  await user.save();
  res.status(200).json(new ApiResponse(200, null, 'Password changed'));
});

// @desc Get leaderboard
exports.getLeaderboard = asyncHandler(async (req, res) => {
  const users = await User.find({ isActive: true })
    .sort('-contributionScore')
    .limit(10)
    .select('username avatar contributionScore badges');

  res.status(200).json(new ApiResponse(200, users));
});
