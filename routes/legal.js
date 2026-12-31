const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const genericCtrl = require('../controllers/genericController');
const models = require('../models/legalModels');

// --- Singleton Configuration Routes ---
const singletons = [
  { path: '/homepage', model: models.LegalHomePage },
  { path: '/aboutus', model: models.LegalAboutUs },
  { path: '/research', model: models.LegalResearch },
  { path: '/contact', model: models.LegalContact },
  { path: '/downloads', model: models.LegalDownload },
  { path: '/pastpapers', model: models.LegalPastPaper },
  { path: '/industrialvisits', model: models.LegalIndustrialVisit },
  { path: '/studentportal', model: models.LegalStudentPortal },
  { path: '/feepayment', model: models.LegalFeePayment },
  { path: '/placements', model: models.LegalPlacement },
  { path: '/admissions', model: models.LegalAdmission },
  { path: '/navbar', model: models.LegalNavbar },
  { path: '/footer', model: models.LegalFooter },
  { path: '/mandatorydisclosure', model: models.LegalMandatoryDisclosure },
  { path: '/codeofconduct', model: models.LegalCodeOfConduct },
  { path: '/programsoverview', model: models.LegalProgramsOverview },
  { path: '/certificateoverview', model: models.LegalCertificateOverview },
  { path: '/internshipexternship', model: models.LegalInternshipExternship },
  { path: '/mootcourt', model: models.LegalMootCourt },
  { path: '/legalaidcell', model: models.LegalAidCell },
  { path: '/skilldevelopment', model: models.LegalSkillDevelopment },
  { path: '/debatesgd', model: models.LegalDebatesGD },
  { path: '/culturalactivities', model: models.LegalCulturalActivities },
  { path: '/guestlecturespage', model: models.LegalGuestLecturesPage },
  { path: '/careerspage', model: models.LegalCareersPage },
  { path: '/feedbackpage', model: models.LegalFeedbackPage },
  { path: '/researchjournal', model: models.LegalResearchJournal }
];

singletons.forEach(({ path, model }) => {
  router.get(path, genericCtrl.getSection(model));
  router.put(path, authMiddleware, genericCtrl.updateSection(model));
});

// --- Collection Based Routes (CRUD) ---
const collections = [
  { path: '/faculty', model: models.LegalFaculty },
  { path: '/programs', model: models.LegalProgram },
  { path: '/testimonials', model: models.LegalTestimonial },
  { path: '/news', model: models.LegalNews },
  { path: '/calendarevents', model: models.LegalCalendarEvent },
  { path: '/photos', model: models.LegalPhoto },
  { path: '/videos', model: models.LegalVideo },
  { path: '/press', model: models.LegalPress },
  { path: '/faqs', model: models.LegalFAQ },
  { path: '/pages', model: models.LegalPage },
  { path: '/facilities', model: models.LegalFacility },
  { path: '/researchprojects', model: models.LegalResearchProject },
  { path: '/publications', model: models.LegalPublication },
  { path: '/alumninetwork', model: models.LegalAlumni },
  { path: '/careers', model: models.LegalCareer },
  { path: '/feedback', model: models.LegalFeedback },
  { path: '/guestlectures', model: models.LegalGuestLecture },
  { path: '/certificates', model: models.LegalCertificate },
  { path: '/courses', model: models.LegalCourse },
  { path: '/faculty', model: models.LegalFaculty },
  { path: '/visitingfaculty', model: models.LegalVisitingFaculty }
];

collections.forEach(({ path, model }) => {
  if (path === '/feedback') {
    // Visitors may submit feedback, but only signed-in admins may read it.
    router.get(path, authMiddleware, genericCtrl.getCollection(model));
    router.post(path, (req, res, next) => {
      if (!String(req.body?.message || '').trim() && !req.body?.rating) return res.status(400).json({ message: 'Please write your feedback first' });
      next();
    }, genericCtrl.createItem(model));
  } else {
    router.get(path, genericCtrl.getCollection(model));
    router.post(path, authMiddleware, genericCtrl.createItem(model));
  }
  router.put(`${path}/:id`, authMiddleware, genericCtrl.updateItem(model));
  router.delete(`${path}/:id`, authMiddleware, genericCtrl.deleteItem(model));
});

// --- Leads ---
router.post('/leads', genericCtrl.createLead(models.LegalLead, 'Legal'));
router.get('/leads', authMiddleware, genericCtrl.getAllLeads(models.LegalLead));
router.put('/leads/:id/status', authMiddleware, genericCtrl.updateLeadStatus(models.LegalLead));


// --- Global URL-Based Page Galleries ---
const GlobalGallery = require('../models/GlobalGallery');

router.get('/page-galleries/by-url', async (req, res) => {
    try {
        let rawUrl = req.query.url || '/';
        let cleanUrl = rawUrl.trim();
        if (!cleanUrl.startsWith('/')) cleanUrl = '/' + cleanUrl;
        if (cleanUrl.length > 1 && cleanUrl.endsWith('/')) cleanUrl = cleanUrl.slice(0, -1);
        const noSlash = cleanUrl.replace(/^\//, '');

        const item = await GlobalGallery.findOne({ 
            portal: 'legal', 
            $or: [
                { urlPath: cleanUrl },
                { urlPath: rawUrl },
                { urlPath: noSlash },
                { urlPath: '/' + noSlash }
            ] 
        });
        res.json(item || {});
    } catch(e) {
        res.status(500).json({error: e.message});
    }
});

router.get('/page-galleries', async (req, res) => {
    try {
        const items = await GlobalGallery.find({ portal: 'legal' });
        res.json(items);
    } catch(e) { res.status(500).json({error: e.message}); }
});

router.post('/page-galleries', authMiddleware, async (req, res) => {
    try {
        let urlPath = req.body.urlPath || '';
        if (!urlPath.startsWith('/')) urlPath = '/' + urlPath;
        if (urlPath.length > 1 && urlPath.endsWith('/')) urlPath = urlPath.slice(0, -1);
        req.body.urlPath = urlPath;
        const item = new GlobalGallery({ ...req.body, portal: 'legal' });
        await item.save();
        res.status(201).json(item);
    } catch(e) { res.status(500).json({error: e.message}); }
});

router.put('/page-galleries/:id', authMiddleware, async (req, res) => {
    try {
        if (req.body.urlPath) {
            let urlPath = req.body.urlPath;
            if (!urlPath.startsWith('/')) urlPath = '/' + urlPath;
            if (urlPath.length > 1 && urlPath.endsWith('/')) urlPath = urlPath.slice(0, -1);
            req.body.urlPath = urlPath;
        }
        const item = await GlobalGallery.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(item);
    } catch(e) { res.status(500).json({error: e.message}); }
});

router.delete('/page-galleries/:id', authMiddleware, async (req, res) => {
    try {
        await GlobalGallery.findByIdAndDelete(req.params.id);
        res.json({ message: 'Deleted' });
    } catch(e) { res.status(500).json({error: e.message}); }
});


// --- Global URL-Based Page Sections ---
const GlobalSection = require('../models/GlobalSection');

router.get('/page-sections/by-url', async (req, res) => {
    try {
        let rawUrl = req.query.url || '/';
        let cleanUrl = rawUrl.trim();
        if (!cleanUrl.startsWith('/')) cleanUrl = '/' + cleanUrl;
        if (cleanUrl.length > 1 && cleanUrl.endsWith('/')) cleanUrl = cleanUrl.slice(0, -1);
        const noSlash = cleanUrl.replace(/^\//, '');

        const item = await GlobalSection.findOne({ 
            portal: 'legal', 
            $or: [
                { urlPath: cleanUrl },
                { urlPath: rawUrl },
                { urlPath: noSlash },
                { urlPath: '/' + noSlash }
            ] 
        });
        res.json(item || {});
    } catch(e) {
        res.status(500).json({error: e.message});
    }
});

router.get('/page-sections', async (req, res) => {
    try {
        const items = await GlobalSection.find({ portal: 'legal' });
        res.json(items);
    } catch(e) { res.status(500).json({error: e.message}); }
});

router.post('/page-sections', authMiddleware, async (req, res) => {
    try {
        const item = new GlobalSection({ ...req.body, portal: 'legal' });
        await item.save();
        res.status(201).json(item);
    } catch(e) { res.status(500).json({error: e.message}); }
});

router.put('/page-sections/:id', authMiddleware, async (req, res) => {
    try {
        const item = await GlobalSection.findByIdAndUpdate(req.params.id, req.body, { new: true });
        res.json(item);
    } catch(e) { res.status(500).json({error: e.message}); }
});

router.delete('/page-sections/:id', authMiddleware, async (req, res) => {
    try {
        await GlobalSection.findByIdAndDelete(req.params.id);
        res.json({ message: 'Deleted' });
    } catch(e) { res.status(500).json({error: e.message}); }
});

// Forward /page-layout requests directly to pageLayouts router
const pageLayoutRoutes = require('./pageLayouts');
router.use('/page-layout', (req, res, next) => {
    req.url = '/legal' + (req.url === '/' ? '/homepage' : req.url);
    pageLayoutRoutes(req, res, next);
});

module.exports = router;
