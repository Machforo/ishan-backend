const mongoose = require('mongoose');

/**
 * One edited piece of wording, image or link on a website.
 *
 * `key` identifies the place in the page (see cms-content/ in each website).
 * Only edits are stored: a key without a document shows the built-in value.
 */
const pageContentSchema = new mongoose.Schema({
  portal: { type: String, required: true },
  key: { type: String, required: true, maxlength: 300 },
  value: { type: String, default: '', maxlength: 20000 },
}, { timestamps: true });

pageContentSchema.index({ portal: 1, key: 1 }, { unique: true });

module.exports = mongoose.model('PageContent', pageContentSchema, 'page_content');
