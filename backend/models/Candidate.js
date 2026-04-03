/**
 * Candidate Model
 * Stores all candidate data: info, scores, transcript, emotion, resume
 */

const mongoose = require('mongoose');

// ─── Emotion Frame Schema ─────────────────────────────────────────────────────
const EmotionFrameSchema = new mongoose.Schema({
  timestamp: { type: Number, required: true },   // seconds from interview start
  emotion: {
    happy:     { type: Number, default: 0 },
    sad:       { type: Number, default: 0 },
    angry:     { type: Number, default: 0 },
    fearful:   { type: Number, default: 0 },
    disgusted: { type: Number, default: 0 },
    surprised: { type: Number, default: 0 },
    neutral:   { type: Number, default: 0 }
  },
  dominantEmotion: { type: String, default: 'neutral' },
  eyeContact:      { type: Boolean, default: true }
}, { _id: false });

// ─── Transcript Entry Schema ──────────────────────────────────────────────────
const TranscriptEntrySchema = new mongoose.Schema({
  questionIndex: { type: Number, required: true },
  question:      { type: String, required: true },
  answer:        { type: String, default: '' },
  keywords:      [String],
  relevanceScore: { type: Number, default: 0 },   // 0-100
  duration:      { type: Number, default: 0 }      // seconds
}, { _id: false });

// ─── Interview Score Schema ───────────────────────────────────────────────────
const InterviewScoreSchema = new mongoose.Schema({
  communication: { type: Number, default: 0 },   // 0-100
  confidence:    { type: Number, default: 0 },   // 0-100
  eyeContact:    { type: Number, default: 0 },   // 0-100
  technical:     { type: Number, default: 0 },   // 0-100
  emotion:       { type: Number, default: 0 },   // 0-100 (positive emotions ratio)
  overall:       { type: Number, default: 0 }    // weighted average
}, { _id: false });

// ─── Resume Score Schema ──────────────────────────────────────────────────────
const ResumeScoreSchema = new mongoose.Schema({
  skillsMatch:      { type: Number, default: 0 },   // 0-100
  educationScore:   { type: Number, default: 0 },
  experienceScore:  { type: Number, default: 0 },
  completeness:     { type: Number, default: 0 },
  overall:          { type: Number, default: 0 }
}, { _id: false });

// ─── Resume Analysis Schema ───────────────────────────────────────────────────
const ResumeAnalysisSchema = new mongoose.Schema({
  rawText:      { type: String, default: '' },
  skills:       [String],
  education:    [String],
  experience:   [String],
  projects:     [String],
  jobRole:      { type: String, default: '' },
  matchedKeywords: [String],
  missingKeywords: [String],
  suggestions:  [String],
  score:        { type: ResumeScoreSchema, default: () => ({}) }
}, { _id: false });

// ─── Main Candidate Schema ────────────────────────────────────────────────────
const CandidateSchema = new mongoose.Schema({
  // Basic Info
  name:  { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: { type: String, default: '' },
  jobRole: { type: String, default: 'General', trim: true },

  // Interview Data
  transcript:   { type: [TranscriptEntrySchema], default: [] },
  emotionData:  { type: [EmotionFrameSchema],    default: [] },
  interviewScore: { type: InterviewScoreSchema, default: () => ({}) },
  interviewCompleted: { type: Boolean, default: false },
  interviewDuration:  { type: Number, default: 0 },  // seconds

  // Resume Data
  resumeFilename: { type: String, default: '' },
  resumeAnalysis: { type: ResumeAnalysisSchema, default: () => ({}) },
  resumeCompleted:{ type: Boolean, default: false },

  // Final Combined Score
  finalScore: {
    interviewWeighted: { type: Number, default: 0 },  // 70%
    resumeWeighted:    { type: Number, default: 0 },  // 30%
    overall:           { type: Number, default: 0 }
  },

  // Status
  status: {
    type: String,
    enum: ['pending', 'interview_done', 'resume_done', 'completed'],
    default: 'pending'
  }
}, {
  timestamps: true  // adds createdAt, updatedAt automatically
});

// ─── Index for fast search ────────────────────────────────────────────────────
CandidateSchema.index({ email: 1 });
CandidateSchema.index({ jobRole: 1 });
CandidateSchema.index({ 'finalScore.overall': -1 });

// ─── Virtual: rank label ──────────────────────────────────────────────────────
CandidateSchema.virtual('rankLabel').get(function () {
  const s = this.finalScore.overall;
  if (s >= 80) return 'Excellent';
  if (s >= 60) return 'Good';
  if (s >= 40) return 'Average';
  return 'Below Average';
});

module.exports = mongoose.model('Candidate', CandidateSchema);
