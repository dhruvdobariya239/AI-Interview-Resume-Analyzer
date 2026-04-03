/**
 * Resume Parser Utility
 * Extracts text from PDF/DOCX and analyzes content
 * Uses: pdf-parse, mammoth, natural (all free)
 */

const pdfParse = require('pdf-parse');
const mammoth  = require('mammoth');
const path     = require('path');
const { JOB_KEYWORDS } = require('./nlpUtils');

// ─── Skill Keywords ───────────────────────────────────────────────────────────
const TECH_SKILLS = [
  // Languages
  'javascript','typescript','python','java','c++','c#','go','rust','ruby','php','swift','kotlin',
  // Frontend
  'react','vue','angular','html','css','tailwind','sass','webpack','vite','nextjs','redux',
  // Backend
  'node','express','django','flask','spring','laravel','fastapi','graphql','rest','api',
  // Databases
  'mongodb','postgresql','mysql','redis','firebase','sqlite','cassandra','elasticsearch',
  // Cloud & DevOps
  'aws','azure','gcp','docker','kubernetes','terraform','jenkins','github actions','ci/cd',
  // AI/ML
  'tensorflow','pytorch','keras','scikit-learn','pandas','numpy','machine learning','deep learning',
  // Tools
  'git','linux','bash','agile','scrum','jira','figma','postman'
];

const EDUCATION_KEYWORDS = [
  'bachelor','master','phd','b.tech','m.tech','b.e','m.e','b.sc','m.sc',
  'computer science','information technology','engineering','university','college',
  'institute','degree','diploma','graduation','cgpa','gpa','percentage'
];

const EXPERIENCE_KEYWORDS = [
  'experience','intern','internship','worked','employed','company','organization',
  'software engineer','developer','analyst','manager','lead','role','position',
  'responsibilities','achieved','developed','built','maintained','designed'
];

const PROJECT_KEYWORDS = [
  'project','developed','built','created','implemented','designed','system',
  'application','app','platform','website','tool','framework','module','api'
];

/**
 * Extract text from PDF buffer
 */
async function extractFromPDF(buffer) {
  const data = await pdfParse(buffer);
  return data.text || '';
}

/**
 * Extract text from DOCX buffer
 */
async function extractFromDOCX(buffer) {
  const result = await mammoth.extractRawText({ buffer });
  return result.value || '';
}

/**
 * Extract text based on file type
 */
async function extractText(buffer, mimetype, originalname) {
  const ext = path.extname(originalname).toLowerCase();
  if (ext === '.pdf' || mimetype === 'application/pdf') {
    return extractFromPDF(buffer);
  }
  if (
    ext === '.docx' ||
    mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    return extractFromDOCX(buffer);
  }
  throw new Error('Unsupported file type. Please upload PDF or DOCX.');
}

/**
 * Find matching keywords in a line of text
 */
function matchKeywords(line, keywordList) {
  const lower = line.toLowerCase();
  return keywordList.filter(kw => lower.includes(kw.toLowerCase()));
}

/**
 * Extract sections from raw resume text
 */
function parseResumeText(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);

  const skills     = new Set();
  const education  = [];
  const experience = [];
  const projects   = [];

  lines.forEach(line => {
    const lower = line.toLowerCase();

    // Skills
    TECH_SKILLS.forEach(skill => {
      if (lower.includes(skill)) skills.add(skill);
    });

    // Education lines
    const eduMatches = matchKeywords(line, EDUCATION_KEYWORDS);
    if (eduMatches.length > 0 && line.length > 10) {
      education.push(line.substring(0, 120));
    }

    // Experience lines
    const expMatches = matchKeywords(line, EXPERIENCE_KEYWORDS);
    if (expMatches.length > 1 && line.length > 15) {
      experience.push(line.substring(0, 120));
    }

    // Project lines
    const projMatches = matchKeywords(line, PROJECT_KEYWORDS);
    if (projMatches.length > 0 && line.length > 15) {
      projects.push(line.substring(0, 120));
    }
  });

  return {
    skills:     [...skills],
    education:  [...new Set(education)].slice(0, 10),
    experience: [...new Set(experience)].slice(0, 10),
    projects:   [...new Set(projects)].slice(0, 10)
  };
}

/**
 * Match resume skills against job role keywords
 */
function matchJobRole(skills, jobRole = 'General') {
  const roleKeywords = JOB_KEYWORDS[jobRole] || JOB_KEYWORDS['General'];
  const skillsLower  = skills.map(s => s.toLowerCase());

  const matched = roleKeywords.filter(kw =>
    skillsLower.some(s => s.includes(kw) || kw.includes(s))
  );
  const missing = roleKeywords.filter(kw =>
    !skillsLower.some(s => s.includes(kw) || kw.includes(s))
  ).slice(0, 8);

  return { matched, missing };
}

/**
 * Generate improvement suggestions based on resume analysis
 */
function generateSuggestions(parsed, matched, missing, scoreBreakdown) {
  const suggestions = [];

  if (parsed.skills.length < 5) {
    suggestions.push('Add more technical skills to your resume (aim for 8-15 relevant skills).');
  }
  if (parsed.education.length === 0) {
    suggestions.push('Include your educational background with degree, institution, and year.');
  }
  if (parsed.experience.length < 2) {
    suggestions.push('Add internships, projects, or work experience entries with impact metrics.');
  }
  if (parsed.projects.length < 2) {
    suggestions.push('Showcase 2-4 projects with technologies used and outcomes achieved.');
  }
  if (missing.length > 3) {
    suggestions.push(`Add missing keywords for your target role: ${missing.slice(0, 5).join(', ')}.`);
  }
  if (scoreBreakdown.skillsMatch < 50) {
    suggestions.push('Tailor your resume skills to better match the job description keywords.');
  }
  suggestions.push('Use action verbs (Developed, Implemented, Designed) to start bullet points.');
  suggestions.push('Quantify achievements where possible (e.g., "Improved performance by 30%").');

  return suggestions.slice(0, 6);
}

/**
 * Calculate resume score breakdown (0-100 each)
 */
function calculateResumeScore(parsed, matched, totalKeywords) {
  const skillsMatch     = Math.min(100, Math.round((matched.length / Math.max(totalKeywords, 1)) * 100));
  const educationScore  = Math.min(100, parsed.education.length  * 20);
  const experienceScore = Math.min(100, parsed.experience.length * 15);
  const completeness    = Math.round(
    (parsed.skills.length > 0     ? 25 : 0) +
    (parsed.education.length > 0  ? 25 : 0) +
    (parsed.experience.length > 0 ? 25 : 0) +
    (parsed.projects.length > 0   ? 25 : 0)
  );

  const overall = Math.round(
    skillsMatch     * 0.40 +
    educationScore  * 0.20 +
    experienceScore * 0.20 +
    completeness    * 0.20
  );

  return { skillsMatch, educationScore, experienceScore, completeness, overall };
}

/**
 * Full resume analysis pipeline
 */
async function analyzeResume(buffer, mimetype, originalname, jobRole = 'General') {
  const rawText = await extractText(buffer, mimetype, originalname);
  const parsed  = parseResumeText(rawText);

  const roleKeywords = JOB_KEYWORDS[jobRole] || JOB_KEYWORDS['General'];
  const { matched, missing } = matchJobRole(parsed.skills, jobRole);

  const score       = calculateResumeScore(parsed, matched, roleKeywords.length);
  const suggestions = generateSuggestions(parsed, matched, missing, score);

  return {
    rawText:         rawText.substring(0, 5000),  // cap stored text
    skills:          parsed.skills,
    education:       parsed.education,
    experience:      parsed.experience,
    projects:        parsed.projects,
    jobRole,
    matchedKeywords: matched,
    missingKeywords: missing,
    suggestions,
    score
  };
}

module.exports = { analyzeResume, extractText };
