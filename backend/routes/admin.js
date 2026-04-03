/**
 * Admin Routes
 * Dashboard analytics, top candidates, charts data
 */

const router    = require('express').Router();
const Candidate = require('../models/Candidate');

/**
 * GET /api/admin/stats
 * Overall statistics for admin dashboard
 */
router.get('/stats', async (req, res) => {
  try {
    const [
      totalCandidates,
      completedCandidates,
      avgScores,
      topCandidates,
      statusBreakdown,
      jobRoleBreakdown
    ] = await Promise.all([
      // Total candidates
      Candidate.countDocuments(),

      // Completed (both interview + resume done)
      Candidate.countDocuments({ status: 'completed' }),

      // Average scores across all candidates with scores
      Candidate.aggregate([
        { $match: { interviewCompleted: true } },
        { $group: {
          _id: null,
          avgInterviewScore: { $avg: '$interviewScore.overall' },
          avgResumeScore:    { $avg: '$resumeAnalysis.score.overall' },
          avgFinalScore:     { $avg: '$finalScore.overall' },
          avgCommunication:  { $avg: '$interviewScore.communication' },
          avgConfidence:     { $avg: '$interviewScore.confidence' },
          avgEyeContact:     { $avg: '$interviewScore.eyeContact' },
          avgTechnical:      { $avg: '$interviewScore.technical' }
        }}
      ]),

      // Top 5 candidates by final score
      Candidate.find({ status: 'completed' })
        .sort({ 'finalScore.overall': -1 })
        .limit(5)
        .select('name email jobRole finalScore interviewScore resumeAnalysis.score status createdAt'),

      // Count by status
      Candidate.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),

      // Count by job role
      Candidate.aggregate([
        { $group: { _id: '$jobRole', count: { $sum: 1 }, avgScore: { $avg: '$finalScore.overall' } } },
        { $sort: { count: -1 } }
      ])
    ]);

    const avg = avgScores[0] || {};

    res.json({
      totalCandidates,
      completedCandidates,
      averages: {
        interview:     Math.round(avg.avgInterviewScore || 0),
        resume:        Math.round(avg.avgResumeScore    || 0),
        final:         Math.round(avg.avgFinalScore     || 0),
        communication: Math.round(avg.avgCommunication  || 0),
        confidence:    Math.round(avg.avgConfidence     || 0),
        eyeContact:    Math.round(avg.avgEyeContact     || 0),
        technical:     Math.round(avg.avgTechnical      || 0)
      },
      topCandidates,
      statusBreakdown,
      jobRoleBreakdown
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/admin/score-distribution
 * Score distribution buckets for histogram chart
 */
router.get('/score-distribution', async (req, res) => {
  try {
    const candidates = await Candidate.find({ status: 'completed' })
      .select('finalScore.overall');

    const buckets = { '0-20': 0, '21-40': 0, '41-60': 0, '61-80': 0, '81-100': 0 };
    candidates.forEach(c => {
      const s = c.finalScore?.overall || 0;
      if (s <= 20)       buckets['0-20']++;
      else if (s <= 40)  buckets['21-40']++;
      else if (s <= 60)  buckets['41-60']++;
      else if (s <= 80)  buckets['61-80']++;
      else               buckets['81-100']++;
    });

    res.json({ distribution: buckets });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/admin/recent
 * Recent 10 candidates
 */
router.get('/recent', async (req, res) => {
  try {
    const candidates = await Candidate.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .select('name email jobRole finalScore status createdAt');
    res.json({ candidates });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
