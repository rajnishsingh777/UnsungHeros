const User = require('../models/User.model');
const Hero = require('../models/Hero.model');
const Nomination = require('../models/Nomination.model');
const Comment = require('../models/Comment.model');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc Admin dashboard stats
exports.getDashboard = asyncHandler(async (req, res) => {
  const [totalUsers, totalHeroes, pendingNominations, reportedComments] = await Promise.all([
    User.countDocuments({ isActive: true }),
    Hero.countDocuments({ status: 'approved' }),
    Nomination.countDocuments({ status: 'pending' }),
    Comment.countDocuments({ isReported: true }),
  ]);

  res.status(200).json(
    new ApiResponse(200, { 
      counts: {
        users: totalUsers,
        heroes: totalHeroes,
        nominations: pendingNominations,
        comments: reportedComments 
      }
    })
  );
});

// @desc List all users
exports.getUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, role } = req.query;
  const query = {};
  if (role) query.role = role;

  const total = await User.countDocuments(query);
  const users = await User.find(query)
    .select('username email avatar role contributionScore isActive createdAt lastLogin')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.status(200).json(new ApiResponse(200, { users, total, pages: Math.ceil(total / limit) }));
});

// @desc Change user role
exports.changeUserRole = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role: req.body.role },
    { new: true }
  ).select('username email role');
  res.status(200).json(new ApiResponse(200, user, 'Role updated'));
});

// @desc Ban/Unban user
exports.toggleBanUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  user.isActive = !user.isActive;
  await user.save();
  res.status(200).json(
    new ApiResponse(200, { isActive: user.isActive }, user.isActive ? 'User unbanned' : 'User banned')
  );
});

// @desc Get reported comments
exports.getReportedComments = asyncHandler(async (req, res) => {
  const comments = await Comment.find({ isReported: true })
    .populate('author', 'username')
    .populate('hero', 'name slug');
  res.status(200).json(new ApiResponse(200, comments));
});

// @desc Hard delete comment
exports.hardDeleteComment = asyncHandler(async (req, res) => {
  await Comment.findByIdAndDelete(req.params.id);
  res.status(200).json(new ApiResponse(200, null, 'Comment permanently deleted'));
});
