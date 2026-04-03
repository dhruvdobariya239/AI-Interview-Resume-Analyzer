const router = require('express').Router()
const Candidate = require('../models/Candidate')
const { calculateInterviewScore, calculateFinalScore } = require('../utils/nlpUtils')

/* =====================================================
   GET QUESTIONS — MUST COME FIRST
===================================================== */

router.get('/questions/:jobRole', (req, res) => {
  const questions = getQuestionsForRole(req.params.jobRole)
  res.json({ questions, jobRole: req.params.jobRole })
})

/* =====================================================
   SUBMIT INTERVIEW
===================================================== */

router.post('/:candidateId/submit', async (req, res) => {
  try {
    const { transcript, emotionData, duration } = req.body
    console.log('Interview submit - emotionData length:', emotionData?.length || 0)

    const candidate = await Candidate.findById(req.params.candidateId)
    if (!candidate)
      return res.status(404).json({ error: 'Candidate not found' })

    const interviewScore = calculateInterviewScore(
      transcript || [],
      emotionData || [],
      candidate.jobRole
    )

    candidate.transcript = transcript || []
    candidate.emotionData = emotionData || []
    candidate.interviewDuration = duration || 0
    candidate.interviewScore = interviewScore
    candidate.interviewCompleted = true

    candidate.status = candidate.resumeCompleted
      ? 'completed'
      : 'interview_done'

    if (candidate.resumeCompleted) {
      candidate.finalScore = calculateFinalScore(
        interviewScore.overall,
        candidate.resumeAnalysis?.score?.overall || 0
      )
    } else {
      candidate.finalScore = {
        interviewWeighted: Math.round(interviewScore.overall * 0.7),
        resumeWeighted: 0,
        overall: Math.round(interviewScore.overall * 0.7)
      }
    }

    await candidate.save()

    res.json({
      message: 'Interview submitted successfully',
      interviewScore,
      finalScore: candidate.finalScore
    })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message })
  }
})

/* =====================================================
   GET INTERVIEW SCORE
===================================================== */

router.get('/:candidateId/score', async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.candidateId)
      .select('interviewScore finalScore interviewCompleted jobRole name')

    if (!candidate)
      return res.status(404).json({ error: 'Candidate not found' })

    res.json(candidate)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message })
  }
})

/* =====================================================
   QUESTION BANK
===================================================== */

function getQuestionsForRole(jobRole) {
  const common = [
    'Tell me about yourself and your background.',
    'What is your greatest professional achievement?',
    'How do you handle working under pressure or tight deadlines?',
    'Where do you see yourself in 5 years?',
    'Describe a challenging situation and how you resolved it.'
  ]

  const roleSpecific = {
    'Software Engineer': [
      'Explain Object-Oriented Programming principles.',
      'Difference between SQL and NoSQL databases?',
      'How do you debug production issues?',
      'Explain RESTful API design.'
    ],
    'Data Scientist': [
      'Supervised vs unsupervised learning?',
      'Handling missing data?',
      'What is overfitting?',
      'Explain bias-variance tradeoff.'
    ],
    'Web Developer': [
      'Client vs server-side rendering?',
      'Explain CSS box model.',
      'What is CORS?',
      'How do you optimize performance?'
    ],
    'DevOps Engineer': [
      'Containers vs virtual machines?',
      'Explain CI/CD pipelines.',
      'How do you monitor production?',
      'Infrastructure as Code?'
    ],
    'General': common
  }

  const specific = roleSpecific[jobRole] || roleSpecific['General']
  return [...specific.slice(0, 4), ...common.slice(0, 3)]
}

module.exports = router