const mongoose = require('mongoose');

const bannerSchema = new mongoose.Schema({
  id: Number,
  image: String,
  tag: String,
  title: String,
  subtitle: String,
  ctaText: { type: String, default: "Apply Now" },
  ctaLink: { type: String, default: "#contact" },
  specialisations: [{ name: String }],
  programs: [{ name: String }],
  stats: [{ num: String, label: String }]
});

const collegeSchema = new mongoose.Schema({
  id: Number,
  name: String,
  short: String,
  desc: String,
  image: String,
  programs: String,
  accreditation: String,
  ctaText: { type: String, default: "Explore" },
  ctaLink: { type: String, default: "#programmes" }
});

const campusLifeSchema = new mongoose.Schema({
  id: Number,
  title: String,
  image: String,
  gallery: [{ url: String }],
  description: String
});

const researchCardSchema = new mongoose.Schema({
  id: Number,
  tag: String,
  title: String,
  image: String,
  link: String
});

const testimonialSchema = new mongoose.Schema({
  id: Number,
  quote: String,
  name: String,
  designation: String, // Added as per user request (Feedback)
  course: String,
  batch: String,
  image: String
});

const achievementSchema = new mongoose.Schema({
  id: Number,
  title: String,
  desc: String
});

const newsSchema = new mongoose.Schema({
  id: Number,
  date: String,
  title: String,
  description: String, // Added as per user request
  image: String,
  link: String // optional: where the news card goes
});

const socialPostSchema = new mongoose.Schema({
  id: Number,
  likes: Number,
  image: String,
  caption: String,
  link: String // optional: the original post
});

const navMenuItemSchema = new mongoose.Schema({
  title: String,
  items: [{ name: String, url: String }]
});

const landingPageSchema = new mongoose.Schema({
  logo: { type: String, default: "https://www.ishan.ac/icons/ishan-logo.svg" },
  newsFlash: [{ tag: String, date: String, title: String, body: String }], // For "News Reflected" in Home Banner
  hero: {
    banners: [bannerSchema]
  },
  highlights: [{ text: String }],
  programCategories: [{ id: String, label: String }],
  programs: {
    ug: [{ name: String, school: String }],
    pg: [{ name: String, school: String }],
    diploma: [{ name: String, school: String }],
    doctoral: [{ name: String, school: String }]
  },
  programmeSection: {
    heading: { type: String, default: "Discover your future-ready programme" },
    subheading: { type: String, default: "Explore programmes across Law, Management, Pharmacy, Ayurveda and Education, approved by BCI, AICTE, PCI, NCISM and NCTE." },
    searchPlaceholder: { type: String, default: "Find Programmes" },
    ctaApply: { type: String, default: "Apply Now" },
    ctaApplyLink: { type: String, default: "#contact" },
    ctaViewAll: { type: String, default: "View All" },
    ctaViewAllLink: { type: String, default: "#colleges" }
  },
  collegeSection: {
    heading: { type: String, default: "Our 5 Colleges" },
    subheading: { type: String, default: "Specialist faculties. One campus." },
    description: { type: String, default: "Across Law, Management, Pharmacy, Ayurveda and Education, choose your calling from the Ishan ecosystem, all approved by respective national regulators." }
  },
  colleges: [collegeSchema],
  campusLife: {
    nationalitiesCount: { type: Number, default: 15 },
    sections: [campusLifeSchema]
  },
  campusLinks: [{ text: String, url: String }],
  facilityLinks: [{ text: String, url: String }],
  researchSection: {
    heading: { type: String, default: "Research Hub" },
    subheading: { type: String, default: "Driving innovation and academic excellence." },
    ctaText: { type: String, default: "Know More" },
    ctaLink: { type: String, default: "#research" }
  },
  researchCards: [researchCardSchema],
  researchLinks: [{ text: String, url: String }],
  placementSection: {
    image: { type: String, default: "https://images.pexels.com/photos/31040302/pexels-photo-31040302.jpeg?w=900" },
    badgeNum: { type: String, default: "100%" },
    badgeText: { type: String, default: "Placement Assistance" },
    heading: { type: String, default: "Placement Support at" },
    highlight: { type: String, default: "Ishan Educational Institutions" },
    description: { type: String, default: "Our dedicated career advisory and placement team provides comprehensive career counselling to identify the unique and distinctive goals of each student." },
    ctaText: { type: String, default: "Placement Process" },
    ctaLink: { type: String, default: "#" },
    recruitersHeading: { type: String, default: "Our Top Recruiters" }
  },
  placementStats: [{ num: String, label: String }],
  recruiters: [{ name: String, icon: String }],
  testimonials: [testimonialSchema],
  achievements: [achievementSchema],
  aboutImages: [{ url: String }],
  aboutContent: {
    title: { type: String, default: "The first multi-disciplinary institution of Greater Noida, shaping professionals since 1994" },
    description: { type: String, default: "From a single management institute to five thriving colleges across Law, Management, Pharmacy, Ayurveda and Education, Ishan has grown into one of North India's most respected names in higher education, with 50,000+ alumni in leadership roles worldwide." },
    ctaText: { type: String, default: "Our Story" },
    ctaLink: { type: String, default: "#about" }
  },
  news: [newsSchema],
  newsSection: { viewAllLink: String },
  socialPosts: [socialPostSchema],
  navMenu: [navMenuItemSchema],
  contactInfo: {
    location: { type: String, default: "Greater Noida, UP" },
    admissionNumber: { type: String, default: "+91-120-2326600" },
    email: { type: String, default: "admissions@ishan.ac" },
    officeHours: { type: String, default: "9:00 AM - 5:00 PM" },
    instagramHandle: { type: String, default: "@ishan_institutions" },
    instagramLink: { type: String, default: "" },
    whatsappNumber: { type: String, default: "918448797700" }
  },
  footerLabels: {
    about: { type: String }, admissions: { type: String }, quickLinks: { type: String }, approvals: { type: String }, group: { type: String }, copyright: { type: String }, privacy: { type: String }, terms: { type: String }, sitemap: { type: String }
  },
  footerLinks: {
    quickLinks: [{ text: String, url: String }],
    rankings: [{ text: String, url: String }],
    group: [{ text: String, url: String }]
  },
  floatingWidgets: {
    whatsapp: { type: String, default: "911234567890" },
    phone: { type: String, default: "+91-120-2326600" },
    applyLink: { type: String, default: "https://ishan-ascend.vercel.app/admissions" }
  },
  pageGallery: { title: String, images: [{ url: String }] }
}, { timestamps: true });

module.exports = {
  LandingPage1: mongoose.model('LandingPage1', landingPageSchema),
  LandingPage2: mongoose.model('LandingPage2', landingPageSchema)
};
