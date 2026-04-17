const mongoose = require('mongoose');

const JOB_STEPS = [
  { step: 1, title: 'Application Review',     description: 'Mentor reviews your application and resume' },
  { step: 2, title: 'Aptitude / Online Test',  description: 'Complete the online assessment within 48 hours' },
  { step: 3, title: 'Technical Round 1',       description: 'DSA + fundamentals interview (60 min)' },
  { step: 4, title: 'Technical Round 2',       description: 'System design + advanced concepts (45 min)' },
  { step: 5, title: 'HR Interview',            description: 'Culture fit, salary negotiation, expectations' },
  { step: 6, title: 'Offer & Onboarding',      description: 'Offer letter, document verification, joining date' }
];

const applicationSchema = new mongoose.Schema({
  applicant: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  coverNote: { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'active', 'rejected', 'hired'],
    default: 'pending'
  },
  currentStep: { type: Number, default: 1 },
  steps: [{
    step: Number,
    title: String,
    status: { type: String, enum: ['pending', 'active', 'passed', 'rejected'], default: 'pending' },
    mentorNote: { type: String, default: '' },
    updatedAt: Date
  }],
  appliedAt: { type: Date, default: Date.now },
  lastActivity: { type: Date, default: Date.now }
});

const jobSchema = new mongoose.Schema({
  mentor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String, required: true },
  type: { type: String, enum: ['Full-time', 'Part-time', 'Internship', 'Contract'], default: 'Full-time' },
  salary: { type: String, required: true },
  description: { type: String, required: true },
  requirements: [{ type: String }],
  skills: [{ type: String }],
  openings: { type: Number, default: 1 },
  deadline: { type: Date },
  status: { type: String, enum: ['open', 'closed', 'draft'], default: 'open' },
  applications: [applicationSchema],
  steps: { type: Array, default: JOB_STEPS }
}, { timestamps: true });

jobSchema.statics.JOB_STEPS = JOB_STEPS;

module.exports = mongoose.model('Job', jobSchema);
