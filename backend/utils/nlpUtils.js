/**
 * NLP Utility
 * Handles keyword extraction, relevance scoring, communication analysis
 * Uses only free/open-source: 'natural' and 'compromise' libraries
 */

const natural = require('natural');
const nlp = require('compromise');

// ─── Job Role Keyword Bank ────────────────────────────────────────────────────
const JOB_KEYWORDS = {
  'Software Engineer': [
    'algorithm','data structure','object oriented','design pattern','api','rest',
    'microservice','database','sql','nosql','git','agile','testing','debugging',
    'deployment','cloud','docker','kubernetes','javascript','python','java','react',
    'node','typescript','scalable','performance','security','code review'
  ],
  'Data Scientist': [
    'machine learning','deep learning','neural network','python','pandas','numpy',
    'tensorflow','pytorch','statistics','data analysis','visualization','sql',
    'feature engineering','model','accuracy','regression','classification',
    'clustering','nlp','computer vision','big data','spark','hypothesis'
  ],
  'Web Developer': [
    'html','css','javascript','react','vue','angular','responsive','api','rest',
    'node','express','database','mongodb','postgresql','git','deployment','hosting',
    'performance','accessibility','seo','webpack','typescript','tailwind'
  ],
  'DevOps Engineer': [
    'ci/cd','docker','kubernetes','aws','azure','gcp','terraform','ansible',
    'monitoring','logging','pipeline','deployment','linux','bash','security',
    'infrastructure','automation','helm','jenkins','git','reliability'
  ],
  'General': [
    'teamwork','communication','problem solving','leadership','management',
    'project','deadline','collaboration','analytical','critical thinking',
    'adaptable','innovative','organized','detail oriented','results driven'
  ]
};

// ─── Positive Confidence Words ────────────────────────────────────────────────
const CONFIDENCE_WORDS = [
  'definitely','certainly','absolutely','confident','clearly','effectively',
  'successfully','achieved','implemented','led','designed','built','created',
  'managed','optimized','improved','delivered','expertise','proficient'
];

// ─── Filler / Weak Words (penalize) ──────────────────────────────────────────
const FILLER_WORDS = [
  'um','uh','like','you know','sort of','kind of','basically','literally',
  'actually','honestly','i mean','right','okay','so yeah','hmm'
];

/**
 * Extract keywords from a text using NLP tokenization + stemming
 */
function extractKeywords(text) {
  if (!text) return [];
  const tokenizer = new natural.WordTokenizer();
  const stemmer = natural.PorterStemmer;
  const stopWords = new Set(natural.stopwords);

  const tokens = tokenizer.tokenize(text.toLowerCase());
  return tokens
    .filter(t => t.length > 2 && !stopWords.has(t))
    .map(t => stemmer.stem(t));
}

/**
 * Calculate relevance score of an answer against job role keywords
 * Returns 0-100
 */
function calculateRelevanceScore(answer, jobRole = 'General') {
  if (!answer || answer.trim().length < 5) return 0;

  const keywords = JOB_KEYWORDS[jobRole] || JOB_KEYWORDS['General'];
  const answerLower = answer.toLowerCase();
  const stemmer = natural.PorterStemmer;

  let matched = 0;
  keywords.forEach(kw => {
    // Check if keyword or its stem appears in answer
    if (
      answerLower.includes(kw) ||
      answerLower.includes(stemmer.stem(kw))
    ) matched++;
  });

  // Base relevance on keyword density, capped at 100
  const ratio = matched / Math.min(keywords.length, 10);
  return Math.min(100, Math.round(ratio * 100));
}

/**
 * Analyze communication quality of an answer
 * Returns 0-100 based on length, filler words, sentence structure
 */
function analyzeCommunication(answer) {
  if (!answer || answer.trim().length < 5) return 0;

  const words = answer.split(/\s+/).filter(Boolean);
  const wordCount = words.length;

  // Ideal answer: 50-200 words
  let lengthScore = 0;
  if      (wordCount >= 50 && wordCount <= 200) lengthScore = 40;
  else if (wordCount >= 20 && wordCount <   50) lengthScore = 25;
  else if (wordCount > 200 && wordCount <= 300) lengthScore = 30;
  else if (wordCount > 300)                     lengthScore = 20;
  else                                           lengthScore = 10;

  // Penalize filler words
  const fillerCount = words.filter(w =>
    FILLER_WORDS.includes(w.toLowerCase())
  ).length;
  const fillerPenalty = Math.min(20, fillerCount * 3);

  // Sentence structure (NLP)
  const doc = nlp(answer);
  const sentences = doc.sentences().length;
  const structureScore = sentences >= 2 ? 30 : 15;

  // Vocabulary diversity (unique words ratio)
  const uniqueWords = new Set(words.map(w => w.toLowerCase())).size;
  const diversityScore = Math.min(30, Math.round((uniqueWords / wordCount) * 30));

  const total = lengthScore + structureScore + diversityScore - fillerPenalty;
  return Math.max(0, Math.min(100, total));
}

/**
 * Analyze confidence from answer text
 * Returns 0-100
 */
function analyzeConfidence(answer) {
  if (!answer) return 0;
  const words = answer.toLowerCase().split(/\s+/);

  const confidentCount = words.filter(w => CONFIDENCE_WORDS.includes(w)).length;
  const fillerCount    = words.filter(w => FILLER_WORDS.includes(w)).length;

  const base = 50;
  const bonus = Math.min(30, confidentCount * 5);
  const penalty = Math.min(30, fillerCount * 4);

  return Math.max(0, Math.min(100, base + bonus - penalty));
}

/**
 * Calculate interview score from all transcript entries + emotion data
 * Returns detailed score breakdown
 */
function calculateInterviewScore(transcript, emotionData, jobRole = 'General') {
  if (!transcript || transcript.length === 0) {
    return { communication: 0, confidence: 0, eyeContact: 0, technical: 0, emotion: 0, overall: 0 };
  }

  // Average scores across all answers
  let totalComm = 0, totalConf = 0, totalRel = 0;

  transcript.forEach(entry => {
    totalComm += analyzeCommunication(entry.answer);
    totalConf += analyzeConfidence(entry.answer);
    totalRel  += calculateRelevanceScore(entry.answer, jobRole);
  });

  const count = transcript.length;
  const communication = Math.round(totalComm / count);
  const confidence    = Math.round(totalConf / count);
  const technical     = Math.round(totalRel  / count);

  // Eye contact from emotion frames
  let eyeContactScore = 75; // default if no data
  if (emotionData && emotionData.length > 0) {
    const eyeFrames = emotionData.filter(f => f.eyeContact).length;
    eyeContactScore = Math.round((eyeFrames / emotionData.length) * 100);
  }

  // Positive emotion ratio
  let emotionScore = 50;
  if (emotionData && emotionData.length > 0) {
    const positiveCount = emotionData.filter(f =>
      ['happy', 'neutral'].includes(f.dominantEmotion)
    ).length;
    emotionScore = Math.round((positiveCount / emotionData.length) * 100);
  }

  // Weighted overall:
  // Communication 30%, Confidence 20%, Eye Contact 20%, Technical 20%, Emotion 10%
  const overall = Math.round(
    communication * 0.30 +
    confidence    * 0.20 +
    eyeContactScore * 0.20 +
    technical     * 0.20 +
    emotionScore  * 0.10
  );

  return { communication, confidence, eyeContact: eyeContactScore, technical, emotion: emotionScore, overall };
}

/**
 * Calculate final combined score
 * Interview: 70%, Resume: 30%
 */
function calculateFinalScore(interviewOverall, resumeOverall) {
  const interviewWeighted = Math.round(interviewOverall * 0.7);
  const resumeWeighted    = Math.round(resumeOverall   * 0.3);
  const overall           = interviewWeighted + resumeWeighted;
  return { interviewWeighted, resumeWeighted, overall };
}

module.exports = {
  extractKeywords,
  calculateRelevanceScore,
  analyzeCommunication,
  analyzeConfidence,
  calculateInterviewScore,
  calculateFinalScore,
  JOB_KEYWORDS
};
