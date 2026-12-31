const mongoose = require('mongoose');

// Feedback and grievances may be anonymous; every other enquiry needs a way to reply.
const mayBeAnonymous = (lead) => /feedback|grievance/i.test(lead.source || '');

const leadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    default: ''
  },
  phone: {
    type: String,
    default: '',
    // A lead is useless without a way to reply, so one of the two is required.
    validate: {
      validator: function (value) { return Boolean(value || this.email || mayBeAnonymous(this)); },
      message: 'A phone number or an email address is required'
    }
  },
  course: {
    type: String
  },
  // Extra answers that only some forms ask for (college, preferred date, CV link…)
  details: [{ _id: false, label: String, value: String }],
  message: {
    type: String
  },
  source: {
    type: String,
    default: 'Website Enquiry Form'
  },
  status: {
    type: String,
    enum: ['New', 'Contacted', 'Closed'],
    default: 'New'
  }
}, { timestamps: true });

// `validate` does not run on an absent path, so check the pair here as well.
leadSchema.pre('validate', function () {
  if (!this.phone && !this.email && !mayBeAnonymous(this)) {
    this.invalidate('phone', 'A phone number or an email address is required');
  }
});

module.exports = mongoose.model('Lead', leadSchema);
