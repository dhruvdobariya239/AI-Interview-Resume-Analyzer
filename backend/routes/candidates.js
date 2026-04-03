/**
 * Candidates Routes
 * CRUD for candidate registration and lookup
 */

const router = require('express').Router();
const Candidate = require('../models/Candidate');

// POST /api/candidates - Register new candidate
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, jobRole } = req.body;
    if (!name || !email) return res.status(400).json({ error: 'Name and email are required.' });

    // Check if candidate already exists
    let candidate = await Candidate.findOne({ email: email.toLowerCase() });
    if (candidate) {
      return res.status(200).json({ message: 'Existing candidate found', candidate });
    }

    candidate = await Candidate.create({ name, email, phone, jobRole });
    res.status(201).json({ message: 'Candidate registered', candidate });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/candidates - List all candidates (with optional search)
router.get('/', async (req, res) => {
  try {
    const { search, jobRole, status, sort = '-createdAt', page = 1, limit = 20 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { name:  { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    if (jobRole) query.jobRole = jobRole;
    if (status)  query.status  = status;

    const skip  = (parseInt(page) - 1) * parseInt(limit);
    const total = await Candidate.countDocuments(query);
    const candidates = await Candidate.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-transcript -emotionData -resumeAnalysis.rawText'); // Lighten payload

    res.json({ candidates, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/candidates/:id - Get candidate detail
router.get('/:id', async (req, res) => {
  try {
    const candidate = await Candidate.findById(req.params.id);
    if (!candidate) return res.status(404).json({ error: 'Candidate not found' });
    res.json(candidate);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/candidates/:id - Delete candidate
router.delete('/:id', async (req, res) => {
  try {
    await Candidate.findByIdAndDelete(req.params.id);
    res.json({ message: 'Candidate deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
