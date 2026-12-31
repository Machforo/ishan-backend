/**
 * Turns whatever a website form posted into a Lead.
 *
 * The forms use different names for the same answer (course / program /
 * programme / dept), and some ask questions the Lead has no column for. Nothing
 * a visitor typed may be dropped, so unknown answers are kept in `details`.
 */
const LABELS = {
  college: 'College', date: 'Preferred date', time: 'Preferred time', batch: 'Batch',
  company: 'Company', role: 'Role', designation: 'Designation', experience: 'Experience',
  cvLink: 'CV link', category: 'Category', subject: 'Subject', userType: 'Visitor type',
  rating: 'Rating', post: 'Post applied for', city: 'City', state: 'State',
};
const COURSE_KEYS = ['course', 'program', 'programme', 'dept', 'department'];
const KNOWN = new Set(['name', 'email', 'phone', 'message', 'source', 'details', ...COURSE_KEYS]);
const IGNORED = new Set(['_id', '__v', 'status', 'createdAt', 'updatedAt', 'consent', 'agree']);

const text = (value, max = 5000) =>
  (typeof value === 'string' || typeof value === 'number') ? String(value).trim().slice(0, max) : '';

module.exports = function toLead(body = {}) {
  const details = [];
  const add = (label, value) => {
    const clean = text(value, 2000);
    if (clean && details.length < 30) details.push({ label: text(label, 100), value: clean });
  };

  if (Array.isArray(body.details)) body.details.forEach((d) => d && add(d.label, d.value));
  Object.keys(body).forEach((key) => {
    if (!KNOWN.has(key) && !IGNORED.has(key)) add(LABELS[key] || key, body[key]);
  });

  const lead = {
    name: text(body.name, 200),
    email: text(body.email, 200),
    phone: text(body.phone, 40),
    course: text(COURSE_KEYS.map((k) => body[k]).find((v) => text(v)), 300),
    message: text(body.message),
    details,
  };
  const source = text(body.source, 200);
  if (source) lead.source = source;
  return lead;
};
