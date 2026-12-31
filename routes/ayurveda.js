const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const genericCtrl = require('../controllers/genericController');
const models = require('../models/ayurvedaModels');

// --- Singleton Configuration Routes ---
const singletons = [
  { path: '/homepage', model: models.AyurvedaHomePage },
  { path: '/aboutus', model: models.AyurvedaAboutUs },
  { path: '/admissions', model: models.AyurvedaAdmissions },
  { path: '/academics', model: models.AyurvedaAcademics },
  { path: '/hospital', model: models.AyurvedaHospital },
  { path: '/students', model: models.AyurvedaStudentCorner },
  { path: '/research', model: models.AyurvedaResearch },
  { path: '/facilities', model: models.AyurvedaFacilities },
  { path: '/digital', model: models.AyurvedaDigitalServices },
  { path: '/contact', model: models.AyurvedaContact },
  { path: '/siteconfig', model: models.AyurvedaSiteConfig },
  { path: '/mandatorydisclosure', model: models.AyurvedaMandatoryDisclosure },
  { path: '/codeofconduct', model: models.AyurvedaCodeOfConduct },
  { path: '/campuslife', model: models.AyurvedaCampusLife },
];

singletons.forEach(({ path, model }) => {
  router.get(path, genericCtrl.getSection(model));
  router.put(path, authMiddleware, genericCtrl.updateSection(model));
});

// --- Collection Based Routes (CRUD) ---
const collections = [
  { path: '/courses', model: models.AyurvedaCourse },
  { path: '/departments', model: models.AyurvedaDepartment },
  { path: '/faculty', model: models.AyurvedaFaculty },
  { path: '/visiting-faculty', model: models.AyurvedaVisitingFaculty },
  { path: '/faqs', model: models.AyurvedaFAQ },
  { path: '/news', model: models.AyurvedaNews },
  { path: '/events', model: models.AyurvedaEvent },
  { path: '/photo-gallery', model: models.AyurvedaPhotoGallery },
  { path: '/video-gallery', model: models.AyurvedaVideoGallery },
  { path: '/press-coverage', model: models.AyurvedaPressCoverage },
  { path: '/blogs', model: models.AyurvedaBlog },
  { path: '/testimonials', model: models.AyurvedaTestimonial },
];

collections.forEach(({ path, model }) => {
  router.get(path, genericCtrl.getCollection(model));
  router.post(path, authMiddleware, genericCtrl.createItem(model));
  router.put(`${path}/:id`, authMiddleware, genericCtrl.updateItem(model));
  router.delete(`${path}/:id`, authMiddleware, genericCtrl.deleteItem(model));
});

// --- Leads ---
router.post('/leads', genericCtrl.createLead(models.AyurvedaLead, 'Ayurveda'));
router.get('/leads', authMiddleware, genericCtrl.getAllLeads(models.AyurvedaLead));
router.put('/leads/:id/status', authMiddleware, genericCtrl.updateLeadStatus(models.AyurvedaLead));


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
            portal: 'ayurveda', 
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
        const items = await GlobalGallery.find({ portal: 'ayurveda' });
        res.json(items);
    } catch(e) { res.status(500).json({error: e.message}); }
});

router.post('/page-galleries', authMiddleware, async (req, res) => {
    try {
        let urlPath = req.body.urlPath || '';
        if (!urlPath.startsWith('/')) urlPath = '/' + urlPath;
        if (urlPath.length > 1 && urlPath.endsWith('/')) urlPath = urlPath.slice(0, -1);
        req.body.urlPath = urlPath;
        const item = new GlobalGallery({ ...req.body, portal: 'ayurveda' });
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
            portal: 'ayurveda', 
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
        const items = await GlobalSection.find({ portal: 'ayurveda' });
        res.json(items);
    } catch(e) { res.status(500).json({error: e.message}); }
});

router.post('/page-sections', authMiddleware, async (req, res) => {
    try {
        const item = new GlobalSection({ ...req.body, portal: 'ayurveda' });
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
    req.url = '/ayurveda' + (req.url === '/' ? '/homepage' : req.url);
    pageLayoutRoutes(req, res, next);
});

module.exports = router;

