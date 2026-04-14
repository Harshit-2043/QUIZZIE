import QuizResult from '../models/QuizResult.js';

export const getLeaderboardController = async (req, res) => {
  try {
    const { quizId, limit = 50, type = 'by-quiz' } = req.query;

    let leaderboard;

    if (type === 'by-quiz' && quizId) {
      // Leaderboard for specific quiz
      leaderboard = await QuizResult.aggregate([
        { $match: { quizId: require('mongoose').Types.ObjectId(quizId) } },
        {
          $group: {
            _id: '$userId',
            bestScore: { $max: '$percentage' },
            attempts: { $sum: 1 },
            averageScore: { $avg: '$percentage' }
          }
        },
        { $sort: { bestScore: -1 } },
        { $limit: parseInt(limit) },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'user'
          }
        },
        { $unwind: '$user' },
        {
          $project: {
            userId: '$_id',
            name: '$user.name',
            email: '$user.email',
            bestScore: 1,
            attempts: 1,
            averageScore: 1,
            _id: 0
          }
        }
      ]);
    } else {
      // Overall leaderboard (all quizzes)
      leaderboard = await QuizResult.aggregate([
        {
          $group: {
            _id: '$userId',
            totalScore: { $sum: '$score' },
            averagePercentage: { $avg: '$percentage' },
            totalAttempts: { $sum: 1 },
            passCount: { $sum: { $cond: ['$isPass', 1, 0] } }
          }
        },
        { $sort: { averagePercentage: -1 } },
        { $limit: parseInt(limit) },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'user'
          }
        },
        { $unwind: '$user' },
        {
          $project: {
            userId: '$_id',
            name: '$user.name',
            email: '$user.email',
            totalScore: 1,
            averagePercentage: 1,
            totalAttempts: 1,
            passCount: 1,
            _id: 0
          }
        }
      ]);
    }

    // Add rank
    const rankedLeaderboard = leaderboard.map((entry, index) => ({
      ...entry,
      rank: index + 1
    }));

    res.json({
      success: true,
      data: rankedLeaderboard
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getUserRankController = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { quizId, type = 'overall' } = req.query;

    let pipeline;

    if (type === 'by-quiz' && quizId) {
      pipeline = [
        { $match: { quizId: require('mongoose').Types.ObjectId(quizId) } },
        {
          $group: {
            _id: '$userId',
            bestScore: { $max: '$percentage' },
            attempts: { $sum: 1 }
          }
        },
        { $sort: { bestScore: -1 } }
      ];
    } else {
      pipeline = [
        {
          $group: {
            _id: '$userId',
            averagePercentage: { $avg: '$percentage' },
            totalAttempts: { $sum: 1 }
          }
        },
        { $sort: { averagePercentage: -1 } }
      ];
    }

    const leaderboard = await QuizResult.aggregate(pipeline);

    const userRank = leaderboard.findIndex(entry => entry._id.toString() === userId) + 1;

    res.json({
      success: true,
      data: {
        rank: userRank || 0,
        totalRanked: leaderboard.length
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
