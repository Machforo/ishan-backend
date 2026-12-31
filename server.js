const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const aboutusRoutes = require('./routes/aboutus');
const collegesRoutes = require('./routes/colleges');
const admissionsRoutes = require('./routes/admissions');
const placementsRoutes = require('./routes/placements');
const campuslifeRoutes = require('./routes/campuslife');
const researchRoutes = require('./routes/research');
const newseventRoutes = require('./routes/newsevent');
const careersRoutes = require('./routes/careers');
const downloadsRoutes = require('./routes/downloads');
const siteContactRoutes = require('./routes/contact');
const enquireRoutes = require('./routes/enquire');
const jobAppRoutes = require('./routes/jobapps');
const ayurvedaRoutes = require('./routes/ayurveda');
const hospitalRoutes = require('./routes/hospital');
const legalRoutes = require('./routes/legal');
const pharmacyRoutes = require('./routes/pharmacy');


const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Serve static admin panel
app.use('/', express.static('public'));

// Database Connection
const MONGO_OPTS = {
  serverSelectionTimeoutMS: 10000,  // give up selecting a server after 10s
  socketTimeoutMS: 45000,           // close idle sockets after 45s
  maxPoolSize: 1,                   // keep pool small for serverless Workers
};

const isCloudflareWorker =
  typeof navigator !== 'undefined' && navigator.userAgent === 'Cloudflare-Workers';
const isLocalRun = !isCloudflareWorker && require.main === module;

function connectWithRetry(attempt = 1) {
  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/ishan-cms';
  mongoose.connect(mongoUri, MONGO_OPTS)
    .then(() => console.log('Connected to MongoDB'))
    .catch((err) => {
      const delay = Math.min(attempt * 2000, 30000); // up to 30s back-off
      console.error(`MongoDB connection error (attempt ${attempt}), retrying in ${delay / 1000}s:`, err.message);
      setTimeout(() => connectWithRetry(attempt + 1), delay);
    });
}

// Requests that arrive while the database is still connecting all wait for the
// same attempt. Starting a new one per request would cut off the others.
let dbConnectPromise = null;
function ensureDbConnected() {
  if (mongoose.connection.readyState === 1) return Promise.resolve();
  if (!dbConnectPromise) {
    dbConnectPromise = connectOnce().finally(() => { dbConnectPromise = null; });
  }
  return dbConnectPromise;
}

async function connectOnce() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    throw new Error('MONGODB_URI is not configured');
  }
  if (mongoose.connection.readyState !== 0) {
    try { await mongoose.disconnect(); } catch (_) {}
  }
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('DB connect timed out after 7s')), 7000);
  });
  try {
    await Promise.race([
      mongoose.connect(mongoUri, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
        socketTimeoutMS: 10000,
        maxPoolSize: 5,
      }),
      timeout,
    ]);
  } finally {
    clearTimeout(timer);
  }
}

mongoose.connection.on('error', (err) => {
  console.error('MongoDB runtime error:', err.message);
});

if (isLocalRun) {
  mongoose.connection.on('disconnected', () => {
    console.warn('MongoDB disconnected — attempting reconnect...');
    connectWithRetry();
  });
  connectWithRetry();
} else {
  // In Cloudflare Workers, lazily connect per request (skip health check)
  app.use(async (req, res, next) => {
    if (req.path === '/api/health') return next();
    if (!req.path.startsWith('/api/')) return next();
    try {
      await ensureDbConnected();
      next();
    } catch (err) {
      console.error('Database connection error:', err.message);
      res.status(503).json({ error: 'Database connection failed', message: err.message });
    }
  });
}

// Routes
const authRoutes = require('./routes/auth');
const leadRoutes = require('./routes/leads');
const contactRoutes = require('./routes/contacts');
const homepageRoutes = require('./routes/homepage');
const userRoutes = require('./routes/users');

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/homepage', homepageRoutes);

app.use('/api/aboutus', aboutusRoutes);
app.use('/api/colleges', collegesRoutes);
app.use('/api/admissions', admissionsRoutes);
app.use('/api/placements', placementsRoutes);
app.use('/api/campuslife', campuslifeRoutes);
app.use('/api/research', researchRoutes);
app.use('/api/newsevent', newseventRoutes);
app.use('/api/careers', careersRoutes);
app.use('/api/downloads', downloadsRoutes);
app.use('/api/contact', siteContactRoutes);
app.use('/api/enquire', enquireRoutes);
app.use('/api/job-applications', jobAppRoutes);
app.use('/api/ayurveda', ayurvedaRoutes);
app.use('/api/hospital', hospitalRoutes);
app.use('/api/legal', legalRoutes);
app.use('/api/law', legalRoutes);
app.use('/api/pharmacy', pharmacyRoutes);

const marqueeRoutes = require('./routes/marquee');
app.use('/api/marquee', marqueeRoutes);

const collegeHeadRoutes = require('./routes/collegeHeadAndText');
app.use('/api/college-head', collegeHeadRoutes);

const programmeHeadRoutes = require('./routes/programmeHeadAndText');
app.use('/api/programme-head', programmeHeadRoutes);

const placementHeadRoutes = require('./routes/placementHeadAndText');
app.use('/api/placement-head', placementHeadRoutes);

const placementHeadV2Routes = require('./routes/placementHeadV2');
app.use('/api/placement-head-v2', placementHeadV2Routes);

const heroV2Routes = require('./routes/heroV2Content');
app.use('/api/hero-v2', heroV2Routes);

const statsStripRoutes = require('./routes/statsStrip');
app.use('/api/stats-strip', statsStripRoutes);

// Landing Pages
const landingPage1Routes = require('./routes/landingPage1');
const landingPage2Routes = require('./routes/landingPage2');
app.use('/api/landing1', landingPage1Routes);
app.use('/api/landing2', landingPage2Routes);
app.use('/api/landingPage1', landingPage1Routes);
app.use('/api/landingPage2', landingPage2Routes);


// Isolated IIMT routes
const iimtRoutes = require('./routes/iimt');
app.use('/api/iimt', iimtRoutes);

// Dynamic Pages
const dynamicPageRoutes = require('./routes/dynamicPages');
app.use('/api/dynamic-pages', dynamicPageRoutes);

// Admin section visibility + duplicated sections (used by the admin panel sidebar)
app.use('/api/page-settings', require('./routes/pageSettings'));
app.use('/api/cloned-pages', require('./routes/clonedPages'));

// Editable wording, images and links for text that has no dedicated CMS field
app.use('/api/page-content', require('./routes/pageContent'));

// Page Layout & Dynamic Section Ordering
const pageLayoutRoutes = require('./routes/pageLayouts');
app.use('/api/page-layouts', pageLayoutRoutes);
// Alias for hospital portal endpoint: /api/hospital/page-layout/:pageId
app.use('/api/hospital/page-layout', (req, res, next) => {
  req.url = '/hospital' + (req.url === '/' ? '/homepage' : req.url);
  pageLayoutRoutes(req, res, next);
});
// Alias for ayurveda portal endpoint: /api/ayurveda/page-layout/:pageId
app.use('/api/ayurveda/page-layout', (req, res, next) => {
  req.url = '/ayurveda' + (req.url === '/' ? '/homepage' : req.url);
  pageLayoutRoutes(req, res, next);
});
// Alias for iimt / ascend portal endpoint: /api/iimt/page-layout/:pageId
app.use('/api/iimt/page-layout', (req, res, next) => {
  req.url = '/iimt' + (req.url === '/' ? '/homepage' : req.url);
  pageLayoutRoutes(req, res, next);
});
// Alias for legal portal endpoint: /api/legal/page-layout/:pageId
app.use('/api/legal/page-layout', (req, res, next) => {
  req.url = '/legal' + (req.url === '/' ? '/homepage' : req.url);
  pageLayoutRoutes(req, res, next);
});
// Alias for law portal endpoint: /api/law/page-layout/:pageId
app.use('/api/law/page-layout', (req, res, next) => {
  req.url = '/law' + (req.url === '/' ? '/homepage' : req.url);
  pageLayoutRoutes(req, res, next);
});
// Alias for pharmacy portal endpoint: /api/pharmacy/page-layout/:pageId
app.use('/api/pharmacy/page-layout', (req, res, next) => {
  req.url = '/pharmacy' + (req.url === '/' ? '/homepage' : req.url);
  pageLayoutRoutes(req, res, next);
});
// Alias for landing1 portal endpoint: /api/landing1/page-layout/:pageId
app.use('/api/landing1/page-layout', (req, res, next) => {
  req.url = '/landing1' + (req.url === '/' ? '/homepage' : req.url);
  pageLayoutRoutes(req, res, next);
});
// Alias for landingPage1 portal endpoint: /api/landingPage1/page-layout/:pageId
app.use('/api/landingPage1/page-layout', (req, res, next) => {
  req.url = '/landingPage1' + (req.url === '/' ? '/homepage' : req.url);
  pageLayoutRoutes(req, res, next);
});
// Alias for landing2 portal endpoint: /api/landing2/page-layout/:pageId
app.use('/api/landing2/page-layout', (req, res, next) => {
  req.url = '/landing2' + (req.url === '/' ? '/homepage' : req.url);
  pageLayoutRoutes(req, res, next);
});
// Alias for landingPage2 portal endpoint: /api/landingPage2/page-layout/:pageId
app.use('/api/landingPage2/page-layout', (req, res, next) => {
  req.url = '/landingPage2' + (req.url === '/' ? '/homepage' : req.url);
  pageLayoutRoutes(req, res, next);
});



// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Ishan CMS Backend is running' });
});

if (isLocalRun) {
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
}

module.exports = app;
