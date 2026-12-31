const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const PageContent = require('../models/PageContent');

const PORTALS = new Set(['legal', 'pharmacy', 'ayurveda', 'hospital', 'iimt', 'landing1', 'landing2']);
const KEY = /^[\w./-]+\|[\w.-]+$/;
// Blocks javascript:, vbscript: and data: links, including ones hidden with spaces.
const unsafe = (value) => /^(javascript|vbscript|data):/i.test(value.replace(/[\u0000-\u0020]+/g, ''));

router.param('portal', (req, res, next, portal) => {
  if (!PORTALS.has(portal)) return res.status(404).json({ message: 'Unknown website' });
  next();
});

/** GET /api/page-content/legal -> { "pages/About|1a2b3c4d": "New wording", … } */
router.get('/:portal', async (req, res) => {
  try {
    const docs = await PageContent.find({ portal: req.params.portal }).select('key value -_id').lean();
    const map = {};
    docs.forEach((d) => { map[d.key] = d.value; });
    res.set('Cache-Control', 'no-cache');
    res.json(map);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

/** PUT /api/page-content/legal { changes: { key: "text" | null } } — null restores the original. */
router.put('/:portal', authMiddleware, async (req, res) => {
  try {
    const { portal } = req.params;
    const changes = req.body?.changes;
    if (!changes || typeof changes !== 'object' || Array.isArray(changes)) {
      return res.status(400).json({ message: 'changes object is required' });
    }
    const entries = Object.entries(changes);
    if (entries.length === 0 || entries.length > 2000) {
      return res.status(400).json({ message: 'Send between 1 and 2000 changes' });
    }
    for (const [key, value] of entries) {
      if (!KEY.test(key) || key.length > 300) return res.status(400).json({ message: `Invalid key: ${key}` });
      if (value !== null && typeof value !== 'string') return res.status(400).json({ message: `Invalid value for ${key}` });
      if (value && value.length > 20000) return res.status(400).json({ message: `Text is too long for ${key}` });
      if (value && unsafe(value)) return res.status(400).json({ message: 'That kind of link is not allowed' });
    }

    await PageContent.bulkWrite(entries.map(([key, value]) => (value === null
      ? { deleteOne: { filter: { portal, key } } }
      : { updateOne: { filter: { portal, key }, update: { $set: { value } }, upsert: true } })));
    res.json({ message: 'Saved', count: entries.length });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
