import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const API = process.env.REACT_APP_API_URL || '';

const SECTIONS = [
  { key: 'education',    label: 'Education',     icon: '🎓' },
  { key: 'experience',   label: 'Experience',     icon: '💼' },
  { key: 'projects',     label: 'Projects',       icon: '🛠️' },
  { key: 'skills',       label: 'Skills',         icon: '⚡' },
  { key: 'languages',    label: 'Languages',      icon: '🌐' },
  { key: 'awards',       label: 'Awards',         icon: '🏆' },
  { key: 'publications', label: 'Publications',   icon: '📄' },
  { key: 'patents',      label: 'Patents',        icon: '💡' },
  { key: 'scholarships', label: 'Scholarships',   icon: '🎖️' },
];

const GOAL_LABELS = {
  job: '💼 Jobs', higher: '🎓 Higher Studies', research: '🔬 Research',
  startup: '🚀 Startup', govt: '🏛️ Govt / PSU', freelance: '🌐 Freelance',
};

const ANALYZE_STEPS = [
  'Extracting education & grades',
  'Scanning work experience',
  'Identifying technical skills',
  'Detecting projects & portfolio',
  'Checking certifications & awards',
  'Analysing publications & patents',
  'Calculating resume strength score',
];

const SAMPLE_RESUME = {
  name: 'Your',
  score: 46,
  sections: {
    education:    { found: true,  detail: 'B.Tech CSE-DS · CGPA 6.24/10 · XII 86.9% · X 98.5%' },
    experience:   { found: false, detail: 'No internships or work experience listed' },
    projects:     { found: false, detail: 'No projects listed' },
    skills:       { found: false, detail: 'No skills section found' },
    languages:    { found: false, detail: 'No languages section' },
    awards:       { found: false, detail: 'No awards or achievements listed' },
    publications: { found: false, detail: 'No publications' },
    patents:      { found: false, detail: 'No patents' },
    scholarships: { found: false, detail: 'No scholarships' },
  },
  insight: `Your resume shows strong academic roots. However, the resume currently only contains the Education section. Now is the critical window to add internships, projects, skills, and certifications. A strong portfolio would significantly expand career options across top-tier product companies and postgraduate admissions.`,
};

function buildPaths() {
  return {
    job: [
      { title: 'Data Science / ML Engineer – Product Companies', desc: 'Join Tier-1 product companies as a data scientist or ML engineer. Leverage your degree with a strong portfolio.', match: 72, timeline: '18–24 months', salary: '₹8–22 LPA starting', location: 'Bangalore, Hyderabad, Pune, Remote', steps: ['Build 3 DS projects', 'Learn SQL + Python', 'Crack DSA (LeetCode 150+)', 'Apply campus/off-campus', 'Clear ML rounds'], tip: 'Open-source contributions and Kaggle rankings can compensate for a lower CGPA.' },
      { title: 'Service Company Placement (TCS, Infosys, Wipro)', desc: 'Campus placements at mass-hiring IT service companies. Focus on aptitude + coding rounds.', match: 85, timeline: '6–12 months (campus)', salary: '₹3.5–6 LPA', location: 'Pan-India', steps: ['Aptitude prep', 'Coding: HackerRank', 'GD / HR rounds', 'Register campus drive', 'Negotiate offer'], tip: 'Apply early — registrations often open in 3rd year itself.' },
      { title: 'SDE at Startup (Series A/B)', desc: 'Startups are flexible with CGPA. Build strong DS/ML projects and showcase them on GitHub.', match: 70, timeline: 'Post internship', salary: '₹5–14 LPA + equity', location: 'Bangalore, Remote-friendly', steps: ['Build GitHub portfolio', 'Intern at startup', 'Convert to PPO', 'Apply via Instahyre'], tip: '2 strong projects + internship = strong entry even with a lower CGPA.' },
    ],
    higher: [
      { title: 'M.Tech at IIT / NIT via GATE', desc: 'GATE CS/DA opens doors to IIT M.Tech in Data Science, AI, and CS with a ₹12,400/month stipend.', match: 60, timeline: 'Prepare & join next cycle', salary: '₹12,400/month stipend', location: 'IIT Bombay, Madras, Hyderabad, NIT Warangal', steps: ['GATE registration', 'Prepare 8–10 months', 'Score 650+ for IIT', 'Fill COAP choices', 'Join M.Tech'], tip: 'GATE score also opens ISRO, DRDO, BEL, and BSNL PSU jobs.' },
      { title: 'MBA at IIM via CAT', desc: 'Data Science + MBA = product management, analytics consulting, or tech startup leadership.', match: 55, timeline: 'CAT Nov, join following year', salary: '₹12–30 LPA (IIM-A average)', location: 'IIM Ahmedabad, Bangalore, Calcutta', steps: ['Quant + VARC + DILR prep', 'Mock tests', 'Target 95+ percentile', 'GD + PI', 'Join PGP'], tip: 'Work experience before CAT significantly improves conversion at new IIMs.' },
      { title: 'MS Abroad (USA / Canada / Germany)', desc: 'MS in Data Science or AI at top universities. Strong SOP + projects matter more than CGPA at mid-tier unis.', match: 58, timeline: 'Apply Dec–Jan, Join Fall', salary: '$60–90K starting (USA)', location: 'USA, Canada, Germany', steps: ['GRE (optional)', 'IELTS / TOEFL 7.5+', 'Build 2–3 projects', 'Strong SOP + LORs', 'Target CSU, UTD, ASU'], tip: 'Germany offers free MS in CS/AI at TU Munich, RWTH Aachen.' },
    ],
    research: [
      { title: 'PhD at IIT / IISc in Data Science / AI', desc: 'Pursue a funded PhD in ML or AI with ₹31,000–35,000/month fellowship.', match: 50, timeline: '5 years', salary: '₹31,000–35,000/month fellowship', location: 'IIT Bombay, IISc Bangalore', steps: ['GATE CSE or DA', 'Contact professors', 'Research statement', 'Written + interview', 'Join PhD'], tip: 'Start reading papers on arXiv now. Email professors with specific research questions.' },
    ],
    startup: [
      { title: 'EdTech / HealthTech Data Product Startup', desc: "Build a data-driven product in India's fastest-growing startup sectors via incubators.", match: 55, timeline: '2–3 years', salary: 'Equity upside; seed ₹25L–1Cr', location: 'Hyderabad, Chennai, Bangalore incubators', steps: ['Validate idea with 50 users', 'Apply to incubator', 'Startup India recognition', 'Seed funding', 'Build & launch MVP'], tip: 'IITM Research Park and your college incubator are directly accessible to you as a student.' },
    ],
    govt: [
      { title: 'GATE → PSU (ISRO, DRDO, BEL, BSNL)', desc: 'GATE score accepted by 50+ PSUs. ISRO and DRDO are most prestigious for CS graduates.', match: 65, timeline: 'GATE → PSU next year', salary: '₹40,000–65,000/month + allowances', location: 'Pan-India', steps: ['Score GATE 650+', 'Apply to ISRO ICRB', 'Apply DRDO SET', 'Clear interview', 'Join next year'], tip: 'One GATE attempt — apply to 10+ PSUs simultaneously.' },
    ],
    freelance: [
      { title: 'Data Science Freelancing (Upwork / Toptal)', desc: 'Indian freelancers in DS/ML earn $20–80/hr on Upwork. Build a niche and climb to Top Rated status.', match: 52, timeline: '6–12 months to first client', salary: '₹2–8L/year initially, ₹15–40L/year mature', location: 'Remote (global clients)', steps: ['2 portfolio projects', 'Create Upwork profile', 'Bid on 20+ jobs', 'Get 5-star review', 'Scale to niche'], tip: 'Kaggle top 10% ranking significantly boosts Upwork client trust.' },
    ],
  };
}

export default function UserDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState('home');
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('');
  const [resumeData, setResumeData] = useState(null);
  const [analyzeIdx, setAnalyzeIdx] = useState(-1);
  const [selectedGoals, setSelectedGoals] = useState([]);
  const [activeTab, setActiveTab] = useState('');
  const [paths, setPaths] = useState({});
  const [scoreBarW, setScoreBarW] = useState(0);
  const fileInputRef = useRef(null);

  const [mentors, setMentors] = useState([]);
  const [mentorsLoading, setMentorsLoading] = useState(false);
  const [apps, setApps] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [statsLoading, setStatsLoading] = useState(true);

  const firstName = user?.name?.split(' ')[0] || 'there';

  useEffect(() => {
    Promise.all([
      axios.get(`${API}/api/jobs/my-applications`),
      axios.get(`${API}/api/jobs`),
    ]).then(([a, j]) => { setApps(a.data); setJobs(j.data); })
      .finally(() => setStatsLoading(false));

    setMentorsLoading(true);
    axios.get(`${API}/api/chat/mentors/list`)
      .then(r => setMentors(r.data))
      .catch(() => {})
      .finally(() => setMentorsLoading(false));
  }, []);

  useEffect(() => {
    const id = 'ep-keyframes';
    if (!document.getElementById(id)) {
      const st = document.createElement('style');
      st.id = id;
      st.textContent = `
        @keyframes ep-pulse{0%,100%{box-shadow:0 0 0 0 rgba(77,142,246,.4)}50%{box-shadow:0 0 0 18px rgba(77,142,246,0)}}
        @keyframes ep-spin{to{transform:rotate(360deg)}}
      `;
      document.head.appendChild(st);
    }
  }, []);

  const handleFile = (f) => { setFileName(f.name); setFileSize((f.size / 1024).toFixed(0) + ' KB'); };
  const onDrop = (e) => { e.preventDefault(); if (e.dataTransfer.files[0]) handleFile(e.dataTransfer.files[0]); };
  const useSample = () => { setFileName('Sample_Resume.pdf'); setFileSize('246 KB'); };
  const removeFile = () => { setFileName(''); setFileSize(''); };

  const startAnalyze = () => {
    setStep('analyzing');
    setAnalyzeIdx(-1);
    setResumeData({ ...SAMPLE_RESUME, name: user?.name?.split(' ')[0] || 'Your' });
    let i = 0;
    const tick = () => {
      setAnalyzeIdx(i); i++;
      if (i < ANALYZE_STEPS.length) setTimeout(tick, 700);
      else setTimeout(() => setStep('goals'), 900);
    };
    setTimeout(tick, 400);
  };

  const toggleGoal = (g) => setSelectedGoals(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g]);

  const generatePaths = () => {
    const all = buildPaths();
    setPaths(all);
    setActiveTab(selectedGoals[0] || '');
    setStep('results');
    setTimeout(() => setScoreBarW(resumeData.score), 350);
  };

  /* ── HOME ── */
  const HomeView = () => {
    const total = apps.length;
    const active = apps.filter(a => a.application?.status === 'active').length;
    const hired  = apps.filter(a => a.application?.status === 'hired').length;

    return (
      <>
        <div className="page-header">
          <h1 className="page-title">Welcome back, {firstName} 👋</h1>
          <p className="page-sub">{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>

        {statsLoading ? <div className="spinner spinner-lg" /> : (
          <>
            <div className="stats-row" style={{ marginBottom: 24 }}>
              {[
                { label: 'Total Applications', val: total,       sub: 'across all jobs',    color: 'var(--blue)' },
                { label: 'In Progress',         val: active,      sub: 'active pipelines',   color: 'var(--amber)' },
                { label: 'Selections',          val: hired,       sub: 'offers received',    color: 'var(--teal)' },
                { label: 'Open Jobs',           val: jobs.length, sub: 'available now',      color: 'var(--indigo)' },
              ].map(s => (
                <div key={s.label} className="stat-card">
                  <div className="stat-label">{s.label}</div>
                  <div className="stat-val" style={{ color: s.color }}>{s.val}</div>
                  <div className="stat-sub">{s.sub}</div>
                </div>
              ))}
            </div>

            {/* Career Path CTA */}
            <div style={{
              background: 'linear-gradient(135deg, rgba(77,142,246,0.12), rgba(108,99,255,0.12))',
              border: '1px solid rgba(77,142,246,0.25)', borderRadius: 20, padding: '24px 28px',
              marginBottom: 24, display: 'flex', alignItems: 'center',
              justifyContent: 'space-between', gap: 20, flexWrap: 'wrap',
            }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--blue)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>✦ AI Career Intelligence</div>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.45rem', marginBottom: 6 }}>Discover your ideal career path</div>
                <div style={{ fontSize: 13.5, color: 'var(--t2)', maxWidth: 480, lineHeight: 1.55 }}>
                  Upload your resume and let AI map every opportunity — from top product companies to higher studies and beyond.
                </div>
              </div>
              <button className="btn btn-primary" style={{ padding: '12px 26px', fontSize: 14, flexShrink: 0 }} onClick={() => setStep('upload')}>
                Analyse My Resume →
              </button>
            </div>

            {/* Quick actions */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 28 }}>
              {[
                { icon: '💼', label: 'Browse Jobs',      sub: `${jobs.length} open`,   action: () => navigate('/jobs'),            color: 'var(--blue)' },
                { icon: '📋', label: 'My Applications',  sub: `${total} submitted`,    action: () => navigate('/my-applications'), color: 'var(--amber)' },
                { icon: '💬', label: 'Chat with Mentor', sub: 'Get guidance',          action: () => navigate('/chat'),            color: 'var(--teal)' },
              ].map(c => (
                <div key={c.label} className="card card-p" style={{ cursor: 'pointer', transition: '.2s' }}
                  onClick={c.action}
                  onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--b3)'}
                  onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--b)'}>
                  <div style={{ fontSize: 24, marginBottom: 8 }}>{c.icon}</div>
                  <div style={{ fontWeight: 600, fontSize: 14.5, marginBottom: 3 }}>{c.label}</div>
                  <div style={{ fontSize: 12.5, color: c.color }}>{c.sub}</div>
                </div>
              ))}
            </div>

            {/* Mentors */}
            <div className="card" style={{ marginBottom: 24 }}>
              <div className="card-header">
                <span style={{ fontWeight: 600 }}>🎓 Connect with a Mentor</span>
                <button className="btn btn-sm btn-ghost" onClick={() => navigate('/chat')}>See all →</button>
              </div>
              <div className="card-body">
                {mentorsLoading ? <div className="spinner" /> : mentors.length === 0 ? (
                  <div style={{ textAlign: 'center', color: 'var(--t2)', fontSize: 13.5, padding: '16px 0' }}>No mentors available yet.</div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
                    {mentors.slice(0, 6).map(m => (
                      <div key={m._id} style={{
                        background: 'var(--bg2)', border: '1px solid var(--b)', borderRadius: 14,
                        padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12,
                        cursor: 'pointer', transition: '.15s',
                      }}
                        onClick={() => navigate('/chat')}
                        onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--b3)'}
                        onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--b)'}>
                        <div className="avatar avatar-teal" style={{ width: 38, height: 38, fontSize: 14, flexShrink: 0 }}>
                          {m.name?.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: 600, fontSize: 13.5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.name}</div>
                          <div style={{ fontSize: 12, color: 'var(--t2)' }}>{m.designation || 'Mentor'}</div>
                          {m.company && <div style={{ fontSize: 11, color: 'var(--blue)', marginTop: 2 }}>{m.company}</div>}
                        </div>
                        <button className="btn btn-sm btn-teal" style={{ marginLeft: 'auto', flexShrink: 0, fontSize: 11, padding: '4px 10px' }}
                          onClick={e => { e.stopPropagation(); navigate('/chat'); }}>Chat</button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Recent applications */}
            <div className="card">
              <div className="card-header">
                <span style={{ fontWeight: 600 }}>Recent Applications</span>
                <button className="btn btn-sm btn-ghost" onClick={() => navigate('/my-applications')}>View all →</button>
              </div>
              <div className="card-body">
                {apps.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--t2)', fontSize: 13.5 }}>
                    No applications yet. <span style={{ color: 'var(--blue)', cursor: 'pointer' }} onClick={() => navigate('/jobs')}>Browse open jobs →</span>
                  </div>
                ) : (
                  <div className="table-wrap">
                    <table>
                      <thead><tr><th>Role</th><th>Company</th><th>Type</th><th>Status</th><th>Step</th></tr></thead>
                      <tbody>
                        {apps.slice(0, 5).map(({ job, application }) => (
                          <tr key={application._id} style={{ cursor: 'pointer' }} onClick={() => navigate('/my-applications')}>
                            <td style={{ fontWeight: 600 }}>{job.title}</td>
                            <td style={{ color: 'var(--blue)' }}>{job.company}</td>
                            <td><span className="badge badge-type">{job.type}</span></td>
                            <td><span className={`badge badge-${application.status}`}>{application.status}</span></td>
                            <td style={{ color: 'var(--t2)' }}>{application.status === 'active' ? `${application.currentStep}/6` : '—'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </>
    );
  };

  /* ── UPLOAD ── */
  const UploadView = () => (
    <>
      <div className="page-header" style={{ marginBottom: 8 }}>
        <button className="btn btn-sm btn-ghost" style={{ marginBottom: 16 }} onClick={() => setStep('home')}>← Back</button>
        <h1 className="page-title">Upload your resume</h1>
        <p className="page-sub">Our AI will extract and score every section — then build personalised career paths for you.</p>
      </div>
      <div style={{ maxWidth: 620 }}>
        <div style={{
          border: `2px dashed ${fileName ? 'var(--blue)' : 'var(--b2)'}`,
          borderRadius: 20, padding: '3rem 2rem', textAlign: 'center',
          cursor: 'pointer', transition: '.3s',
          background: fileName ? 'rgba(77,142,246,0.04)' : 'var(--card)',
        }}
          onDragOver={e => e.preventDefault()} onDrop={onDrop}
          onClick={() => !fileName && fileInputRef.current?.click()}>
          <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx" style={{ display: 'none' }}
            onChange={e => e.target.files[0] && handleFile(e.target.files[0])} />
          <div style={{ width: 64, height: 64, borderRadius: 16, background: 'rgba(77,142,246,0.1)', border: '1px solid rgba(77,142,246,0.2)', margin: '0 auto 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>📄</div>
          <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 6 }}>Drop your resume here</div>
          <div style={{ color: 'var(--t2)', fontSize: 13.5 }}>PDF, DOC or DOCX · Max 10MB</div>
        </div>

        {fileName && (
          <div style={{ background: 'var(--bg2)', border: '1px solid var(--b2)', borderRadius: 12, padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 12, marginTop: 12 }}>
            <div style={{ width: 38, height: 38, background: 'rgba(239,68,68,0.15)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>📄</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13.5, fontWeight: 500 }}>{fileName}</div>
              <div style={{ fontSize: 12, color: 'var(--t2)' }}>{fileSize}</div>
            </div>
            <button onClick={removeFile} style={{ background: 'none', border: 'none', color: 'var(--t3)', cursor: 'pointer', fontSize: 20, padding: 4 }}>×</button>
          </div>
        )}

        <div style={{ display: 'flex', gap: 12, marginTop: 20, flexWrap: 'wrap' }}>
          <button className="btn btn-ghost" onClick={useSample}>📋 Use sample resume</button>
          {fileName && <button className="btn btn-primary" onClick={startAnalyze}>Analyse Resume →</button>}
        </div>
      </div>
    </>
  );

  /* ── ANALYZING ── */
  const AnalyzingView = () => (
    <div style={{ maxWidth: 520, margin: '0 auto', textAlign: 'center' }}>
      <div style={{ width: 100, height: 100, borderRadius: '50%', border: '2px solid var(--blue)', margin: '0 auto 2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', animation: 'ep-pulse 2s ease-in-out infinite', fontSize: '2rem' }}>🤖</div>
      <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.8rem', marginBottom: 6 }}>Analysing your resume</h2>
      <p style={{ color: 'var(--t2)', fontSize: 13.5, marginBottom: 8 }}>Our AI is parsing every section of your document</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 24, textAlign: 'left' }}>
        {ANALYZE_STEPS.map((label, i) => {
          const isDone = i < analyzeIdx;
          const isActive = i === analyzeIdx;
          return (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
              background: isDone ? 'rgba(15,185,129,0.05)' : 'var(--card)',
              border: `1px solid ${isDone ? 'rgba(15,185,129,0.3)' : isActive ? 'var(--blue)' : 'var(--b)'}`,
              borderRadius: 12, fontSize: 13.5, transition: '.5s',
            }}>
              {isDone ? (
                <span style={{ color: 'var(--teal)', fontSize: 16, flexShrink: 0 }}>✓</span>
              ) : isActive ? (
                <span style={{ display: 'inline-block', width: 14, height: 14, border: '2px solid var(--b2)', borderTopColor: 'var(--blue)', borderRadius: '50%', animation: 'ep-spin .8s linear infinite', flexShrink: 0 }} />
              ) : (
                <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--b2)', display: 'inline-block', flexShrink: 0 }} />
              )}
              <span style={{ color: isDone ? 'var(--teal)' : isActive ? 'var(--text)' : 'var(--t2)' }}>{label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );

  /* ── GOALS ── */
  const GOAL_OPTS = [
    { key: 'job',       icon: '💼', label: 'Get a Job',           desc: 'Placement, campus hiring, off-campus, product & service companies' },
    { key: 'higher',    icon: '🎓', label: 'Higher Studies',      desc: 'M.Tech, MBA, MS abroad, GATE, GRE, GMAT, CAT prep paths' },
    { key: 'research',  icon: '🔬', label: 'Research & PhD',      desc: 'IIT/IISc PhD, CSIR, DRDO, international research fellowships' },
    { key: 'startup',   icon: '🚀', label: 'Startup / Build',     desc: 'Entrepreneurship, incubators, MSME, product launch' },
    { key: 'govt',      icon: '🏛️', label: 'Government / PSU',   desc: 'UPSC, SSC, state PSC, bank exams, ISRO, DRDO, NIC careers' },
    { key: 'freelance', icon: '🌐', label: 'Freelance / Remote',  desc: 'Upwork, Toptal, remote-first tech roles, consulting' },
  ];
  const GoalsView = () => (
    <>
      <div className="page-header">
        <h1 className="page-title">What are your upcoming plans?</h1>
        <p className="page-sub">Select one or more goals. EduPath will generate tailored paths for each.</p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 24, maxWidth: 760 }}>
        {GOAL_OPTS.map(g => {
          const sel = selectedGoals.includes(g.key);
          return (
            <div key={g.key} onClick={() => toggleGoal(g.key)} style={{
              background: sel ? 'rgba(77,142,246,0.08)' : 'var(--card)',
              border: `1px solid ${sel ? 'var(--blue)' : 'var(--b)'}`,
              borderRadius: 20, padding: '1.4rem', cursor: 'pointer',
              transition: '.2s', textAlign: 'center',
              boxShadow: sel ? '0 0 24px rgba(77,142,246,0.12)' : 'none',
            }}>
              <div style={{ fontSize: '2rem', marginBottom: 8 }}>{g.icon}</div>
              <div style={{ fontWeight: 600, fontSize: 14.5, marginBottom: 4 }}>{g.label}</div>
              <div style={{ fontSize: 12, color: 'var(--t2)', lineHeight: 1.5 }}>{g.desc}</div>
            </div>
          );
        })}
      </div>
      <button className="btn btn-primary" style={{ padding: '13px 32px', fontSize: 15, opacity: selectedGoals.length ? 1 : .4, pointerEvents: selectedGoals.length ? 'auto' : 'none' }}
        onClick={generatePaths}>Generate My Career Paths →</button>
    </>
  );

  /* ── RESULTS ── */
  const ResultsView = () => {
    const d = resumeData;
    const missing = SECTIONS.filter(s => !d.sections[s.key]?.found);
    const found   = SECTIONS.filter(s =>  d.sections[s.key]?.found);
    const curPaths = paths[activeTab] || [];

    return (
      <div style={{ maxWidth: 920 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ display: 'inline-block', background: 'rgba(77,142,246,0.12)', border: '1px solid rgba(77,142,246,0.3)', color: 'var(--blue)', fontSize: 11, padding: '4px 14px', borderRadius: 20, marginBottom: 12, letterSpacing: 1, textTransform: 'uppercase' }}>Career Intelligence Report</div>
          <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.9rem', marginBottom: 4 }}>{d.name}'s Career Report</h1>
          <p style={{ color: 'var(--t2)', fontSize: 13.5 }}>Based on your resume analysis and selected goals</p>
        </div>

        {/* Scores */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 20 }}>
          {[
            { label: 'Resume Score', val: `${d.score}/100`, color: 'var(--amber)', barColor: 'linear-gradient(90deg,var(--amber),var(--blue))', barW: scoreBarW, sub: 'Room to grow — follow the path suggestions below' },
            { label: 'Sections Detected', val: `${found.length}/${SECTIONS.length}`, color: 'var(--teal)', barColor: 'linear-gradient(90deg,var(--teal),var(--blue))', barW: (found.length / SECTIONS.length) * 100, sub: 'Education & basic contact info found' },
          ].map(s => (
            <div key={s.label} className="card card-p">
              <div style={{ fontSize: 11, color: 'var(--t2)', textTransform: 'uppercase', letterSpacing: .8, marginBottom: 8 }}>{s.label}</div>
              <div style={{ fontSize: 28, fontWeight: 700, color: s.color, marginBottom: 4 }}>{s.val}</div>
              <p style={{ fontSize: 12.5, color: 'var(--t2)', marginBottom: 10 }}>{s.sub}</p>
              <div style={{ background: 'var(--bg2)', height: 4, borderRadius: 2, overflow: 'hidden' }}>
                <div style={{ height: '100%', borderRadius: 2, background: s.barColor, width: s.barW + '%', transition: 'width 1.2s ease' }} />
              </div>
            </div>
          ))}
        </div>

        {/* Sections grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10, marginBottom: 20 }}>
          {SECTIONS.map(s => {
            const fd = d.sections[s.key];
            return (
              <div key={s.key} title={fd?.detail || ''} style={{ background: 'var(--card)', border: '1px solid var(--b)', borderRadius: 12, padding: 12, textAlign: 'center' }}>
                <div style={{ fontSize: 11, color: 'var(--t2)', textTransform: 'uppercase', letterSpacing: .5, marginBottom: 6 }}>{s.icon} {s.label}</div>
                <span style={{ fontSize: 11, fontWeight: 600, padding: '3px 10px', borderRadius: 20, background: fd?.found ? 'rgba(15,185,129,0.12)' : 'rgba(239,68,68,0.1)', color: fd?.found ? 'var(--teal)' : 'var(--red)', border: `1px solid ${fd?.found ? 'rgba(15,185,129,0.2)' : 'rgba(239,68,68,0.2)'}` }}>
                  {fd?.found ? 'Found' : 'Missing'}
                </span>
              </div>
            );
          })}
        </div>

        {/* AI Insight */}
        <div style={{ background: 'rgba(77,142,246,0.06)', border: '1px solid rgba(77,142,246,0.2)', borderRadius: 20, padding: '1.4rem', marginBottom: 28 }}>
          <div style={{ fontSize: 11, color: 'var(--blue)', textTransform: 'uppercase', letterSpacing: .8, marginBottom: 8 }}>🤖 AI Insight</div>
          <p style={{ fontSize: 13.5, lineHeight: 1.65, color: 'var(--t2)' }}>{d.insight}</p>
        </div>

        {/* Resume as Object */}
        <div className="card" style={{ marginBottom: 28 }}>
          <div className="card-header">
            <span style={{ fontWeight: 600 }}>📦 Resume as Object</span>
            <span style={{ fontSize: 12, color: 'var(--t2)' }}>Structured data extracted from your resume</span>
          </div>
          <div className="card-body">
            <div style={{ background: 'var(--bg2)', borderRadius: 12, padding: '16px 20px', fontFamily: 'monospace', fontSize: 12.5, color: 'var(--t2)', lineHeight: 1.85, overflowX: 'auto' }}>
              <span style={{ color: 'var(--indigo)' }}>const</span> <span style={{ color: 'var(--blue)' }}>resume</span> <span style={{ color: 'var(--text)' }}>=</span> {'{'}<br/>
              &nbsp;&nbsp;<span style={{ color: 'var(--teal)' }}>name</span>: <span style={{ color: 'var(--amber)' }}>"{user?.name || 'User'}"</span>,<br/>
              &nbsp;&nbsp;<span style={{ color: 'var(--teal)' }}>score</span>: <span style={{ color: 'var(--amber)' }}>{d.score}</span>,<br/>
              &nbsp;&nbsp;<span style={{ color: 'var(--teal)' }}>goals</span>: [<span style={{ color: 'var(--amber)' }}>{selectedGoals.map(g => `"${g}"`).join(', ')}</span>],<br/>
              &nbsp;&nbsp;<span style={{ color: 'var(--teal)' }}>sections</span>: {'{'}<br/>
              {SECTIONS.map(s => (
                <React.Fragment key={s.key}>
                  &nbsp;&nbsp;&nbsp;&nbsp;<span style={{ color: 'var(--teal)' }}>{s.key}</span>:{' '}
                  {'{'} <span style={{ color: 'var(--indigo)' }}>found</span>:{' '}
                  <span style={{ color: d.sections[s.key]?.found ? 'var(--teal)' : 'var(--red)' }}>
                    {d.sections[s.key]?.found ? 'true' : 'false'}
                  </span>{' '}{'}'},{' '}
                  <span style={{ color: 'var(--t3)' }}>// {d.sections[s.key]?.detail}</span><br/>
                </React.Fragment>
              ))}
              &nbsp;&nbsp;{'}'}<br/>
              {'}'};
            </div>
          </div>
        </div>

        {/* Career Paths */}
        <h2 style={{ fontFamily: "'Playfair Display', serif", fontSize: '1.5rem', marginBottom: 4 }}>Your Career Paths</h2>
        <p style={{ color: 'var(--t2)', fontSize: 13.5, marginBottom: 16 }}>Ranked by match score based on your resume profile</p>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 20 }}>
          {selectedGoals.map(g => (
            <button key={g} onClick={() => setActiveTab(g)} style={{
              padding: '7px 18px', borderRadius: 20, fontSize: 13, fontWeight: 500, fontFamily: 'inherit',
              cursor: 'pointer', border: `1px solid ${activeTab === g ? 'var(--blue)' : 'var(--b)'}`,
              background: activeTab === g ? 'var(--blue)' : 'transparent',
              color: activeTab === g ? '#fff' : 'var(--t2)', transition: '.15s',
            }}>{GOAL_LABELS[g] || g}</button>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 28 }}>
          {curPaths.map((p, i) => {
            const matchColor = p.match >= 75 ? 'var(--teal)' : p.match >= 55 ? 'var(--amber)' : 'var(--blue)';
            const matchBg    = p.match >= 75 ? 'rgba(15,185,129,0.12)' : p.match >= 55 ? 'rgba(245,158,11,0.12)' : 'rgba(77,142,246,0.12)';
            return (
              <div key={i} className="card card-p" style={{ transition: '.2s' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--b2)'}
                onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--b)'}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 15.5, marginBottom: 4 }}>{p.title}</div>
                    <div style={{ fontSize: 13, color: 'var(--t2)', lineHeight: 1.55 }}>{p.desc}</div>
                  </div>
                  <span style={{ padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 700, background: matchBg, color: matchColor, flexShrink: 0 }}>{p.match}% match</span>
                </div>
                <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 10 }}>
                  {[['⏱', 'Timeline', p.timeline], ['💰', 'Salary', p.salary], ['📍', 'Location', p.location]].map(([ico, lbl, val]) => (
                    <div key={lbl} style={{ fontSize: 12.5, color: 'var(--t2)', display: 'flex', gap: 5 }}>{ico} {lbl}: <span style={{ color: 'var(--text)' }}>{val}</span></div>
                  ))}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
                  {p.steps.map((s, si) => (
                    <React.Fragment key={si}>
                      <span style={{ background: 'var(--bg2)', border: '1px solid var(--b)', borderRadius: 8, padding: '3px 10px', fontSize: 12, color: 'var(--t2)' }}>{s}</span>
                      {si < p.steps.length - 1 && <span style={{ color: 'var(--t3)', fontSize: 11 }}>›</span>}
                    </React.Fragment>
                  ))}
                </div>
                <div style={{ fontSize: 12.5, color: 'var(--t2)', background: 'rgba(77,142,246,0.04)', border: '1px solid rgba(77,142,246,0.12)', borderRadius: 8, padding: '8px 12px' }}>📌 {p.tip}</div>
              </div>
            );
          })}
        </div>

        {/* Resume Boosters */}
        <div className="card card-p" style={{ marginBottom: 28 }}>
          <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 6 }}>⚡ Quick Resume Boosters</div>
          <p style={{ fontSize: 13, color: 'var(--t2)', marginBottom: 14 }}>Adding these sections could raise your score to <strong style={{ color: 'var(--blue)' }}>78+</strong></p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {missing.map(s => (
              <span key={s.key} style={{ background: 'rgba(77,142,246,0.12)', border: '1px solid rgba(77,142,246,0.25)', color: 'var(--blue)', fontSize: 12, padding: '4px 12px', borderRadius: 20 }}>{s.icon} {s.label}</span>
            ))}
          </div>
        </div>

        {/* Mentor CTA */}
        <div style={{
          background: 'linear-gradient(135deg,rgba(15,185,129,0.08),rgba(77,142,246,0.08))',
          border: '1px solid rgba(15,185,129,0.2)', borderRadius: 20, padding: '24px 28px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16,
          marginBottom: 24,
        }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 16, marginBottom: 4 }}>💬 Talk to a Mentor about your path</div>
            <div style={{ fontSize: 13, color: 'var(--t2)' }}>
              {mentors.length > 0 ? `${mentors.length} mentor${mentors.length > 1 ? 's' : ''} available` : 'Connect with an experienced mentor for personalised guidance'}
            </div>
          </div>
          <button className="btn btn-teal" onClick={() => navigate('/chat')}>Connect with Mentor →</button>
        </div>

        <button className="btn btn-ghost" onClick={() => { setStep('home'); setSelectedGoals([]); setScoreBarW(0); }}>← Back to Dashboard</button>
      </div>
    );
  };

  return (
    <div className="page-wrap">
      {step !== 'home' && (
        <div style={{ display: 'flex', gap: 8, marginBottom: 28, flexWrap: 'wrap' }}>
          {[['1', 'upload'], ['2', 'analyzing'], ['3', 'goals'], ['4', 'results']].map(([n, s]) => (
            <div key={s} style={{
              padding: '5px 14px', borderRadius: 20, fontSize: 12, fontWeight: 500,
              border: `1px solid ${step === s ? 'var(--blue)' : 'var(--b)'}`,
              background: step === s ? 'var(--blue)' : 'transparent',
              color: step === s ? '#fff' : 'var(--t2)', transition: '.2s',
            }}>{n}. {s.charAt(0).toUpperCase() + s.slice(1)}</div>
          ))}
        </div>
      )}

      {step === 'home'      && <HomeView />}
      {step === 'upload'    && <UploadView />}
      {step === 'analyzing' && <AnalyzingView />}
      {step === 'goals'     && <GoalsView />}
      {step === 'results'   && <ResultsView />}
    </div>
  );
}
