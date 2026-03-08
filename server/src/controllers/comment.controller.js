const Comment = require('../models/Comment.model');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc Get comments for a hero
exports.getComments = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const comments = await Comment.find({
    hero: req.params.heroId,
    parentComment: null,
    isDeleted: false,
  })
    .populate('author', 'username avatar')
    .sort('-createdAt')
    .skip((page - 1) * limit)
    .limit(Number(limit));

  // Fetch replies for each top-level comment
  const commentsWithReplies = await Promise.all(
    comments.map(async (comment) => {
      const replies = await Comment.find({
        parentComment: comment._id,
        isDeleted: false,
      }).populate('author', 'username avatar').sort('createdAt');
      return { ...comment.toObject(), replies };
    })
  );

  const total = await Comment.countDocuments({
    hero: req.params.heroId,
    parentComment: null,
    isDeleted: false,
  });

  res.status(200).json(new ApiResponse(200, { comments: commentsWithReplies, total }));
});

// @desc Post a comment
exports.createComment = asyncHandler(async (req, res) => {
  const comment = await Comment.create({
    hero: req.params.heroId,
    author: req.user._id,
    text: req.body.text,
  });

  const populated = await Comment.findById(comment._id).populate('author', 'username avatar');
  res.status(201).json(new ApiResponse(201, populated, 'Comment posted'));
});

// @desc Reply to a comment
exports.replyToComment = asyncHandler(async (req, res) => {
  const parent = await Comment.findById(req.params.commentId);
  if (!parent) throw new ApiError(404, 'Comment not found');

  const reply = await Comment.create({
    hero: req.params.heroId,
    author: req.user._id,
    text: req.body.text,
    parentComment: req.params.commentId,
  });

  const populated = await Comment.findById(reply._id).populate('author', 'username avatar');
  res.status(201).json(new ApiResponse(201, populated, 'Reply posted'));
});

// @desc Edit comment (within 10 min)
exports.updateComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);
  if (!comment) throw new ApiError(404, 'Comment not found');
  if (comment.author.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Not authorized');
  }

  const timeDiff = Date.now() - comment.createdAt.getTime();
  if (timeDiff > 10 * 60 * 1000) {
    throw new ApiError(400, 'Can only edit comments within 10 minutes');
  }

  comment.text = req.body.text;
  await comment.save();
  res.status(200).json(new ApiResponse(200, comment));
});

// @desc Delete comment (soft)
exports.deleteComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);
  if (!comment) throw new ApiError(404, 'Comment not found');

  if (comment.author.toString() !== req.user._id.toString() && req.user.role === 'user') {
    throw new ApiError(403, 'Not authorized');
  }

  comment.isDeleted = true;
  comment.text = '[deleted]';
  await comment.save();
  res.status(200).json(new ApiResponse(200, null, 'Comment deleted'));
});

// @desc Like/unlike comment
exports.likeComment = asyncHandler(async (req, res) => {
  const comment = await Comment.findById(req.params.commentId);
  if (!comment) throw new ApiError(404, 'Comment not found');

  const userId = req.user._id;
  const hasLiked = comment.likes.includes(userId);

  if (hasLiked) {
    comment.likes.pull(userId);
    comment.likeCount -= 1;
  } else {
    comment.likes.push(userId);
    comment.likeCount += 1;
  }

  await comment.save();
  res.status(200).json(new ApiResponse(200, { likeCount: comment.likeCount, liked: !hasLiked }));
});

// @desc Report comment
exports.reportComment = asyncHandler(async (req, res) => {
  await Comment.findByIdAndUpdate(req.params.commentId, { isReported: true });
  res.status(200).json(new ApiResponse(200, null, 'Comment reported'));
});
