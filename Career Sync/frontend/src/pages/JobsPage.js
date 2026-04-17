import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API = process.env.REACT_APP_API_URL || '';

const JOB_STEPS = [
  { step: 1, title: 'Application Review', icon: '👀' },
  { step: 2, title: 'Aptitude / Online Test', icon: '📝' },
  { step: 3, title: 'Technical Round 1', icon: '💻' },
  { step: 4, title: 'Technical Round 2', icon: '🔧' },
  { step: 5, title: 'HR Interview', icon: '🤝' },
  { step: 6, title: 'Offer & Onboarding', icon: '🎉' },
];

export default function JobsPage({ toast }) {
  const { user } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [coverNote, setCoverNote] = useState('');
  const [applying, setApplying] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showPipeline, setShowPipeline] = useState(false);

  useEffect(() => { loadJobs(); }, []);

  const loadJobs = async () => {
    setLoading(true);
    const r = await axios.get(`${API}/api/jobs`);
    setJobs(r.data);
    setLoading(false);
  };

  const apply = async () => {
    setApplying(true);
    try {
      await axios.post(`${API}/api/jobs/${selected._id}/apply`, { coverNote });
      toast('Application submitted! 🎉', 'success');
      setShowModal(false);
      setCoverNote('');
      loadJobs();
    } catch (err) {
      toast(err.response?.data?.message || 'Error applying', 'error');
    } finally { setApplying(false); }
  };

  const openApply = (job) => { setSelected(job); setShowModal(true); };

  return (
    <div className="page-wrap">
      <div className="page-header">
        <h1 className="page-title">Browse Opportunities</h1>
        <p className="page-sub">{jobs.length} open positions posted by mentors</p>
      </div>

      {/* Pipeline explainer */}
      <div className="card mb-4" style={{ padding: '18px 22px', marginBottom: 24, background: 'rgba(77,142,246,0.04)', borderColor: 'rgba(77,142,246,0.18)' }}>
        <div className="flex items-center justify-between mb-2">
          <div style={{ fontSize: 13.5, fontWeight: 600 }}>📋 How the hiring process works</div>
          <button className="btn btn-sm btn-ghost" onClick={() => setShowPipeline(!showPipeline)}>{showPipeline ? 'Hide' : 'Show'} steps</button>
        </div>
        {showPipeline && (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
            {JOB_STEPS.map((s, i) => (
              <div key={s.step} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ background: 'rgba(77,142,246,0.1)', border: '1px solid rgba(77,142,246,0.2)', borderRadius: 10, padding: '6px 12px', fontSize: 12.5 }}>
                  <span style={{ marginRight: 5 }}>{s.icon}</span>{s.step}. {s.title}
                </div>
                {i < JOB_STEPS.length - 1 && <span style={{ color: 'var(--t3)', fontSize: 12 }}>›</span>}
              </div>
            ))}
          </div>
        )}
      </div>

      {loading && <div className="spinner spinner-lg" />}

      <div className="job-grid">
        {jobs.map(job => (
          <div key={job._id} className="job-card">
            <div className="flex items-center justify-between mb-1">
              <span className={`badge badge-${job.type === 'Internship' ? 'active' : 'type'}`}>{job.type}</span>
              <span className="badge badge-open">Open</span>
            </div>
            <div className="job-title mt-2">{job.title}</div>
            <div className="job-company">{job.company}</div>
            <div className="job-meta">
              <span className="job-meta-item">📍 {job.location}</span>
              <span className="job-meta-item">💰 {job.salary}</span>
              <span className="job-meta-item">👥 {job.openings} opening{job.openings > 1 ? 's' : ''}</span>
            </div>
            <div className="job-skills">
              {(job.skills || []).slice(0, 4).map(s => <span key={s} className="skill-tag">{s}</span>)}
            </div>
            <p style={{ fontSize: 13, color: 'var(--t2)', lineHeight: 1.5, marginBottom: 14 }}>{job.description?.substring(0, 100)}...</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button className="btn btn-primary btn-sm flex-1" onClick={() => openApply(job)}>Apply Now</button>
            </div>
            <div style={{ fontSize: 11, color: 'var(--t3)', marginTop: 10 }}>
              Posted by {job.mentor?.name} · {job.mentor?.company}
            </div>
          </div>
        ))}
      </div>

      {!loading && jobs.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">💼</div>
          <div className="empty-title">No open positions right now</div>
          <div className="empty-sub">Check back later or connect with a mentor</div>
        </div>
      )}

      {/* Apply Modal */}
      {showModal && selected && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <button className="modal-close" onClick={() => setShowModal(false)}>×</button>
            <h2 className="modal-title">Apply — {selected.title}</h2>
            <div style={{ background: 'var(--bg2)', border: '1px solid var(--b)', borderRadius: 'var(--r)', padding: '14px 16px', marginBottom: 20 }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{selected.company}</div>
              <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--t2)' }}>
                <span>📍 {selected.location}</span>
                <span>💰 {selected.salary}</span>
                <span>📋 {selected.type}</span>
              </div>
            </div>

            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--t2)', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: 10 }}>Your 6-step journey</div>
              <div className="pipeline">
                {JOB_STEPS.map(s => (
                  <div key={s.step} className="pipeline-step">
                    <div className="step-circle" style={{ background: s.step === 1 ? 'rgba(77,142,246,0.15)' : 'none', borderColor: s.step === 1 ? 'var(--blue)' : 'var(--b2)', color: s.step === 1 ? 'var(--blue)' : 'var(--t3)', fontSize: 11 }}>
                      {s.step}
                    </div>
                    <div className="step-content">
                      <div className="step-title">{s.title}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Cover Note (optional)</label>
              <textarea className="form-textarea" placeholder="Why are you a great fit for this role?" value={coverNote} onChange={e => setCoverNote(e.target.value)} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" style={{ flex: 1 }} onClick={apply} disabled={applying}>
                {applying ? 'Submitting...' : 'Submit Application →'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
