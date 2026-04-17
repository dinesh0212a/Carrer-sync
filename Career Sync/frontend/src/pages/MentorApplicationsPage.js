import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || '';

const STEP_INFO = [
  { step: 1, icon: '👀', title: 'Application Review' },
  { step: 2, icon: '📝', title: 'Aptitude / Online Test' },
  { step: 3, icon: '💻', title: 'Technical Round 1' },
  { step: 4, icon: '🔧', title: 'Technical Round 2' },
  { step: 5, icon: '🤝', title: 'HR Interview' },
  { step: 6, icon: '🎉', title: 'Offer & Onboarding' },
];

export default function MentorApplicationsPage({ toast }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);
  const [note, setNote] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => { loadJobs(); }, []);

  const loadJobs = async () => {
    setLoading(true);
    const r = await axios.get(`${API}/api/jobs/mentor`);
    setJobs(r.data);
    if (r.data.length > 0 && !selectedJob) setSelectedJob(r.data[0]);
    setLoading(false);
  };

  const updateStep = async (action) => {
    if (!selectedApp || !selectedJob) return;
    setUpdating(true);
    try {
      await axios.patch(`${API}/api/jobs/${selectedJob._id}/applications/${selectedApp._id}/step`, { action, note });
      toast(action === 'pass' ? '✅ Candidate moved to next step!' : '❌ Candidate rejected', action === 'pass' ? 'success' : 'error');
      setNote('');
      await loadJobs();
      // refresh selectedApp
      const refreshed = jobs.find(j => j._id === selectedJob._id);
      if (refreshed) {
        const app = refreshed.applications?.find(a => a._id === selectedApp._id);
        setSelectedApp(app || null);
      }
    } catch (err) {
      toast(err.response?.data?.message || 'Error updating step', 'error');
    } finally { setUpdating(false); }
  };

  const initials = (name = '') => name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
  const statusColor = { active: 'var(--blue)', rejected: 'var(--red)', hired: 'var(--teal)', pending: 'var(--amber)' };

  const currentJob = jobs.find(j => j._id === selectedJob?._id) || selectedJob;
  const apps = currentJob?.applications || [];

  return (
    <div className="page-wrap" style={{ maxWidth: 1200 }}>
      <div className="page-header">
        <h1 className="page-title">Applications Manager</h1>
        <p className="page-sub">Review candidates and update their hiring pipeline steps</p>
      </div>

      {loading && <div className="spinner spinner-lg" />}

      {!loading && (
        <div style={{ display: 'flex', gap: 20 }}>
          {/* Left: job + applicant list */}
          <div style={{ width: 320, flexShrink: 0 }}>
            {/* Job selector */}
            <div style={{ marginBottom: 14 }}>
              <div style={{ fontSize: 11, color: 'var(--t2)', textTransform: 'uppercase', letterSpacing: '.8px', marginBottom: 8 }}>Select Vacancy</div>
              {jobs.map(job => (
                <div key={job._id}
                  onClick={() => { setSelectedJob(job); setSelectedApp(null); }}
                  style={{
                    padding: '10px 14px', borderRadius: 'var(--r)', cursor: 'pointer', marginBottom: 6,
                    background: selectedJob?._id === job._id ? 'rgba(77,142,246,0.1)' : 'var(--card)',
                    border: `1px solid ${selectedJob?._id === job._id ? 'rgba(77,142,246,0.25)' : 'var(--b)'}`,
                    transition: '.15s'
                  }}>
                  <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 2 }}>{job.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--t2)' }}>{job.applications?.length || 0} applicants</div>
                </div>
              ))}
              {jobs.length === 0 && <div style={{ color: 'var(--t2)', fontSize: 13 }}>No vacancies yet</div>}
            </div>

            {/* Applicant list */}
            {currentJob && (
              <>
                <div style={{ fontSize: 11, color: 'var(--t2)', textTransform: 'uppercase', letterSpacing: '.8px', marginBottom: 8 }}>Applicants ({apps.length})</div>
                {apps.length === 0 && <div style={{ color: 'var(--t2)', fontSize: 13, padding: '10px 0' }}>No applications yet</div>}
                {apps.map(app => (
                  <div key={app._id}
                    onClick={() => setSelectedApp(app)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px',
                      borderRadius: 'var(--r)', cursor: 'pointer', marginBottom: 6, transition: '.15s',
                      background: selectedApp?._id === app._id ? 'rgba(77,142,246,0.08)' : 'var(--card)',
                      border: `1px solid ${selectedApp?._id === app._id ? 'rgba(77,142,246,0.2)' : 'var(--b)'}`
                    }}>
                    <div className="avatar avatar-blue" style={{ width: 34, height: 34, fontSize: 12 }}>
                      {initials(app.applicant?.name)}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{app.applicant?.name}</div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                        <span style={{ fontSize: 11, color: statusColor[app.status] || 'var(--t2)', fontWeight: 600 }}>
                          {app.status === 'active' ? `Step ${app.currentStep}/6` : app.status}
                        </span>
                      </div>
                    </div>
                    <span className={`badge badge-${app.status}`} style={{ fontSize: 10 }}>
                      {app.status === 'active' ? `${app.currentStep}/6` : app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                    </span>
                  </div>
                ))}
              </>
            )}
          </div>

          {/* Right: applicant detail + pipeline controls */}
          <div style={{ flex: 1 }}>
            {!selectedApp ? (
              <div className="empty-state card" style={{ padding: '60px 20px' }}>
                <div className="empty-icon">👈</div>
                <div className="empty-title">Select an applicant</div>
                <div className="empty-sub">Choose a candidate from the left to review their pipeline</div>
              </div>
            ) : (
              <div className="card">
                {/* Applicant header */}
                <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--b)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div className="avatar avatar-blue" style={{ width: 50, height: 50, fontSize: 16 }}>
                      {initials(selectedApp.applicant?.name)}
                    </div>
                    <div>
                      <div style={{ fontSize: 17, fontWeight: 700, marginBottom: 3 }}>{selectedApp.applicant?.name}</div>
                      <div style={{ fontSize: 13, color: 'var(--t2)' }}>{selectedApp.applicant?.email}</div>
                    </div>
                    <div style={{ marginLeft: 'auto' }}>
                      <span className={`badge badge-${selectedApp.status}`} style={{ fontSize: 12, padding: '5px 13px' }}>
                        {selectedApp.status === 'active' ? `Step ${selectedApp.currentStep} of 6` : selectedApp.status.charAt(0).toUpperCase() + selectedApp.status.slice(1)}
                      </span>
                    </div>
                  </div>
                  {selectedApp.coverNote && (
                    <div style={{ marginTop: 14, background: 'var(--bg2)', border: '1px solid var(--b)', borderRadius: 'var(--r)', padding: '12px 16px', fontSize: 13.5, color: 'var(--t2)', lineHeight: 1.5 }}>
                      <span style={{ color: 'var(--text)', fontWeight: 600 }}>Cover note: </span>{selectedApp.coverNote}
                    </div>
                  )}
                </div>

                {/* Pipeline */}
                <div style={{ padding: '20px 24px' }}>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--t2)', textTransform: 'uppercase', letterSpacing: '.8px', marginBottom: 16 }}>Hiring Pipeline</div>
                  <div className="pipeline">
                    {STEP_INFO.map((info, i) => {
                      const stepData = selectedApp.steps?.find(s => s.step === info.step);
                      const st = stepData?.status || 'pending';
                      const isCurrent = selectedApp.status === 'active' && selectedApp.currentStep === info.step;
                      return (
                        <div key={info.step} className="pipeline-step">
                          <div className={`step-circle ${st}`} style={isCurrent ? { boxShadow: '0 0 0 3px rgba(77,142,246,0.2)' } : {}}>
                            {st === 'passed' ? '✓' : st === 'rejected' ? '✕' : info.icon}
                          </div>
                          <div className="step-content">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                              <div className="step-title">{info.title}</div>
                              <span className={`badge badge-${st}`} style={{ fontSize: 10 }}>{st}</span>
                              {isCurrent && <span style={{ fontSize: 10, color: 'var(--blue)', fontWeight: 600 }}>← Current</span>}
                            </div>
                            {stepData?.mentorNote && <div className="step-note">Your note: {stepData.mentorNote}</div>}
                            {stepData?.updatedAt && <div style={{ fontSize: 11, color: 'var(--t3)', marginTop: 3 }}>Updated {new Date(stepData.updatedAt).toLocaleDateString()}</div>}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Action panel */}
                  {selectedApp.status === 'active' && (
                    <div style={{ marginTop: 20, background: 'rgba(77,142,246,0.04)', border: '1px solid rgba(77,142,246,0.18)', borderRadius: 'var(--r2)', padding: '18px 20px' }}>
                      <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 4 }}>
                        Update Step {selectedApp.currentStep}: {STEP_INFO[selectedApp.currentStep - 1]?.title}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--t2)', marginBottom: 14 }}>
                        Pass the candidate to step {selectedApp.currentStep + 1 <= 6 ? selectedApp.currentStep + 1 : 'final offer'}, or reject their application.
                      </div>
                      <div className="form-group">
                        <label className="form-label">Feedback / Note to candidate (optional)</label>
                        <textarea className="form-textarea" placeholder="e.g. Strong performance in round 1. Moving to system design..." value={note} onChange={e => setNote(e.target.value)} style={{ minHeight: 70 }} />
                      </div>
                      <div style={{ display: 'flex', gap: 10 }}>
                        <button className="btn btn-red" style={{ flex: 1 }} onClick={() => updateStep('reject')} disabled={updating}>
                          ✕ Reject Application
                        </button>
                        <button className="btn btn-teal" style={{ flex: 1 }} onClick={() => updateStep('pass')} disabled={updating}>
                          {updating ? 'Updating...' : selectedApp.currentStep >= 6 ? '🎉 Mark as Hired' : `✓ Pass to Step ${selectedApp.currentStep + 1}`}
                        </button>
                      </div>
                    </div>
                  )}

                  {selectedApp.status === 'hired' && (
                    <div style={{ marginTop: 20, background: 'rgba(15,185,129,0.06)', border: '1px solid rgba(15,185,129,0.2)', borderRadius: 'var(--r)', padding: '14px 18px', color: 'var(--teal)', fontWeight: 600 }}>
                      🎉 Candidate has been hired!
                    </div>
                  )}
                  {selectedApp.status === 'rejected' && (
                    <div style={{ marginTop: 20, background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 'var(--r)', padding: '14px 18px', color: 'var(--red)', fontWeight: 600 }}>
                      ✕ This application has been closed.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
