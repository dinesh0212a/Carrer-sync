const router = require('express').Router();
const Job = require('../models/Job');
const { protect, mentorOnly } = require('../middleware/auth');

// GET /api/jobs  — all open jobs (users see this)
router.get('/', protect, async (req, res) => {
  try {
    const jobs = await Job.find({ status: 'open' })
      .populate('mentor', 'name designation company')
      .select('-applications.steps');
    res.json(jobs);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/jobs/mentor  — mentor's own jobs with all applications
router.get('/mentor', protect, mentorOnly, async (req, res) => {
  try {
    const jobs = await Job.find({ mentor: req.user._id })
      .populate('applications.applicant', 'name email resume careerGoals');
    res.json(jobs);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// GET /api/jobs/my-applications  — user's applications
router.get('/my-applications', protect, async (req, res) => {
  try {
    const jobs = await Job.find({ 'applications.applicant': req.user._id })
      .populate('mentor', 'name designation company');
    const result = jobs.map(j => {
      const app = j.applications.find(a => a.applicant.toString() === req.user._id.toString());
      return { job: { _id: j._id, title: j.title, company: j.company, location: j.location,
                      type: j.type, salary: j.salary, mentor: j.mentor },
               application: app };
    });
    res.json(result);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/jobs  — mentor creates job
router.post('/', protect, mentorOnly, async (req, res) => {
  try {
    const { title, company, location, type, salary, description, requirements, skills, openings, deadline } = req.body;
    const initSteps = Job.JOB_STEPS.map(s => ({ ...s, status: 'pending' }));
    const job = await Job.create({
      mentor: req.user._id, title, company, location, type, salary,
      description, requirements, skills, openings, deadline, steps: initSteps
    });
    res.status(201).json(job);
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// POST /api/jobs/:id/apply  — user applies
router.post('/:id/apply', protect, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job || job.status !== 'open') return res.status(400).json({ message: 'Job not available' });

    const alreadyApplied = job.applications.find(a => a.applicant.toString() === req.user._id.toString());
    if (alreadyApplied) return res.status(400).json({ message: 'Already applied' });

    const initSteps = Job.JOB_STEPS.map((s, i) => ({
      step: s.step, title: s.title,
      status: i === 0 ? 'active' : 'pending'
    }));

    job.applications.push({
      applicant: req.user._id,
      coverNote: req.body.coverNote || '',
      status: 'active',
      currentStep: 1,
      steps: initSteps
    });
    await job.save();
    res.status(201).json({ message: 'Application submitted successfully' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// PATCH /api/jobs/:jobId/applications/:appId/step  — mentor updates a step
router.patch('/:jobId/applications/:appId/step', protect, mentorOnly, async (req, res) => {
  try {
    const { action, note } = req.body; // action: 'pass' | 'reject'
    const job = await Job.findOne({ _id: req.params.jobId, mentor: req.user._id });
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const app = job.applications.id(req.params.appId);
    if (!app) return res.status(404).json({ message: 'Application not found' });
    if (app.status === 'rejected' || app.status === 'hired') 
      return res.status(400).json({ message: 'Application already closed' });

    const stepIdx = app.steps.findIndex(s => s.step === app.currentStep);
    if (stepIdx === -1) return res.status(400).json({ message: 'Step not found' });

    app.steps[stepIdx].updatedAt = new Date();
    app.steps[stepIdx].mentorNote = note || '';

    if (action === 'reject') {
      app.steps[stepIdx].status = 'rejected';
      app.status = 'rejected';
    } else if (action === 'pass') {
      app.steps[stepIdx].status = 'passed';
      if (app.currentStep >= 6) {
        app.status = 'hired';
      } else {
        app.currentStep += 1;
        app.steps[stepIdx + 1].status = 'active';
      }
    }
    app.lastActivity = new Date();
    await job.save();

    // emit socket event
    if (req.io) {
      req.io.to(app.applicant.toString()).emit('step_update', {
        jobId: job._id, jobTitle: job.title, appId: app._id,
        action, currentStep: app.currentStep, status: app.status,
        note: note || ''
      });
    }
    res.json({ message: 'Step updated', application: app });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

// DELETE /api/jobs/:id  — mentor closes job
router.delete('/:id', protect, mentorOnly, async (req, res) => {
  try {
    await Job.findOneAndUpdate({ _id: req.params.id, mentor: req.user._id }, { status: 'closed' });
    res.json({ message: 'Job closed' });
  } catch (err) { res.status(500).json({ message: err.message }); }
});

module.exports = router;
