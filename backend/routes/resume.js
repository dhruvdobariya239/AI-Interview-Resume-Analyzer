/**
 * Resume Routes
 * Upload and analyze PDF/DOCX resume
 */

const router  = require('express').Router();
const Candidate = require('../models/Candidate');
const upload    = require('../middleware/upload');
const { analyzeResume } = require('../utils/resumeParser');
const { calculateFinalScore } = require('../utils/nlpUtils');

/**
 * POST /api/resume/:candidateId/upload
 * Upload and analyze resume for a candidate
 */
router.post('/:candidateId/upload', upload.single('resume'), async (req, res) => {
  try {
    console.log('Resume upload request received for candidate:', req.params.candidateId)
    console.log('File received:', req.file ? req.file.originalname : 'No file')

    if (!req.file) return res.status(400).json({ error: 'No file uploaded.' });

    const candidate = await Candidate.findById(req.params.candidateId);
    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });

    console.log('Starting resume analysis...')
    // Analyze resume using our parser
    const analysis = await analyzeResume(
      req.file.buffer,
      req.file.mimetype,
      req.file.originalname,
      candidate.jobRole
    );

    console.log('Resume analysis completed:', analysis.score)

    // Store results
    candidate.resumeFilename  = req.file.originalname;
    candidate.resumeAnalysis  = analysis;
    candidate.resumeCompleted = true;

    // Update status
    candidate.status = candidate.interviewCompleted ? 'completed' : 'resume_done';

    // Recalculate final score
    const interviewOverall = candidate.interviewCompleted
      ? candidate.interviewScore.overall
      : 0;

    candidate.finalScore = calculateFinalScore(interviewOverall, analysis.score.overall);

    await candidate.save();

    console.log('Resume saved successfully')

    res.json({
      message:  'Resume analyzed successfully',
      analysis: {
        skills:          analysis.skills,
        education:       analysis.education,
        experience:      analysis.experience,
        projects:        analysis.projects,
        matchedKeywords: analysis.matchedKeywords,
        missingKeywords: analysis.missingKeywords,
        suggestions:     analysis.suggestions,
        score:           analysis.score
      },
      finalScore: candidate.finalScore
    });
  } catch (err) {
    console.error('Resume upload error:', err)
    res.status(500).json({ error: err.message });
  }
});

/**
 * GET /api/resume/:candidateId
 * Get resume analysis for a candidate
 */
router.get('/:candidateId', async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.candidateId)
      .select('resumeAnalysis resumeCompleted resumeFilename finalScore name');
    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });
    res.json(candidate);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
