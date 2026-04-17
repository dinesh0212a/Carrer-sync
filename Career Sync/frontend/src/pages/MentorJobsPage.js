import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || '';

const EMPTY_FORM = {
  title: '', company: '', location: '', type: 'Full-time',
  salary: '', description: '', requirements: '', skills: '', openings: 1, deadline: ''
};

export default function MentorJobsPage({ toast }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  useEffect(() => { loadJobs(); }, []);

  const loadJobs = async () => {
    setLoading(true);
    const r = await axios.get(`${API}/api/jobs/mentor`);
    setJobs(r.data);
    setLoading(false);
  };

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const create = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.post(`${API}/api/jobs`, {
        ...form,
        requirements: form.requirements.split('\n').filter(Boolean),
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
        openings: Number(form.openings)
      });
      toast('Job vacancy created! 🎉', 'success');
      setShowCreate(false);
      setForm(EMPTY_FORM);
      loadJobs();
    } catch (err) {
      toast(err.response?.data?.message || 'Error creating job', 'error');
    } finally { setSaving(false); }
  };

  const closeJob = async (id) => {
    if (!window.confirm('Close this vacancy?')) return;
    await axios.delete(`${API}/api/jobs/${id}`);
    toast('Job closed', 'info');
    loadJobs();
  };

  return (
    <div className="page-wrap">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h1 className="page-title">My Vacancies</h1>
          <p className="page-sub">Create and manage job openings for students</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>+ Post Vacancy</button>
      </div>

      {loading && <div className="spinner spinner-lg" />}

      {!loading && jobs.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📢</div>
          <div className="empty-title">No vacancies posted</div>
          <div className="empty-sub">Post your first job vacancy to start receiving applications</div>
          <button className="btn btn-primary mt-3" onClick={() => setShowCreate(true)}>Post First Vacancy</button>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {jobs.map(job => {
          const total = job.applications?.length || 0;
          const active = job.applications?.filter(a => a.status === 'active').length || 0;
          const hired = job.applications?.filter(a => a.status === 'hired').length || 0;
          const rejected = job.applications?.filter(a => a.status === 'rejected').length || 0;
          return (
            <div key={job._id} className="card">
              <div style={{ padding: '18px 22px' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, marginBottom: 14 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                      <h3 style={{ fontSize: 16, fontWeight: 600 }}>{job.title}</h3>
                      <span className={`badge badge-${job.status}`}>{job.status}</span>
                      <span className="badge badge-type">{job.type}</span>
                    </div>
                    <div style={{ color: 'var(--blue)', fontSize: 13.5, fontWeight: 500, marginBottom: 6 }}>{job.company}</div>
                    <div style={{ display: 'flex', gap: 16, fontSize: 12.5, color: 'var(--t2)' }}>
                      <span>📍 {job.location}</span>
                      <span>💰 {job.salary}</span>
                      <span>👥 {job.openings} opening{job.openings > 1 ? 's' : ''}</span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    {job.status === 'open' && <button className="btn btn-sm btn-red" onClick={() => closeJob(job._id)}>Close</button>}
                  </div>
                </div>

                {/* Application stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 10 }}>
                  {[
                    { label: 'Total', val: total, color: 'var(--text)' },
                    { label: 'In Progress', val: active, color: 'var(--blue)' },
                    { label: 'Hired', val: hired, color: 'var(--teal)' },
                    { label: 'Rejected', val: rejected, color: 'var(--red)' },
                  ].map(s => (
                    <div key={s.label} style={{ background: 'var(--bg2)', border: '1px solid var(--b)', borderRadius: 'var(--r)', padding: '10px 14px', textAlign: 'center' }}>
                      <div style={{ fontSize: 20, fontWeight: 700, color: s.color }}>{s.val}</div>
                      <div style={{ fontSize: 11, color: 'var(--t2)', marginTop: 2 }}>{s.label}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Job Modal */}
      {showCreate && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowCreate(false)}>
          <div className="modal" style={{ maxWidth: 600 }}>
            <button className="modal-close" onClick={() => setShowCreate(false)}>×</button>
            <h2 className="modal-title">Post a New Vacancy</h2>
            <form onSubmit={create}>
              <div className="input-row">
                <div className="form-group">
                  <label className="form-label">Job Title *</label>
                  <input className="form-input" placeholder="e.g. Data Science Intern" value={form.title} onChange={e => set('title', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Company *</label>
                  <input className="form-input" placeholder="e.g. Infosys" value={form.company} onChange={e => set('company', e.target.value)} required />
                </div>
              </div>
              <div className="input-row">
                <div className="form-group">
                  <label className="form-label">Location *</label>
                  <input className="form-input" placeholder="e.g. Hyderabad / Remote" value={form.location} onChange={e => set('location', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Type</label>
                  <select className="form-select" value={form.type} onChange={e => set('type', e.target.value)}>
                    {['Full-time','Part-time','Internship','Contract'].map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div className="input-row">
                <div className="form-group">
                  <label className="form-label">Salary / Stipend *</label>
                  <input className="form-input" placeholder="e.g. ₹6–10 LPA" value={form.salary} onChange={e => set('salary', e.target.value)} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Openings</label>
                  <input className="form-input" type="number" min="1" value={form.openings} onChange={e => set('openings', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Description *</label>
                <textarea className="form-textarea" placeholder="Describe the role, responsibilities..." value={form.description} onChange={e => set('description', e.target.value)} required style={{ minHeight: 90 }} />
              </div>
              <div className="form-group">
                <label className="form-label">Skills Required (comma-separated)</label>
                <input className="form-input" placeholder="Python, SQL, Machine Learning, Power BI" value={form.skills} onChange={e => set('skills', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Requirements (one per line)</label>
                <textarea className="form-textarea" placeholder="B.Tech in CS/IT&#10;CGPA above 6.0&#10;Strong DSA skills" value={form.requirements} onChange={e => set('requirements', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Application Deadline</label>
                <input className="form-input" type="date" value={form.deadline} onChange={e => set('deadline', e.target.value)} />
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button type="button" className="btn btn-ghost" style={{ flex: 1 }} onClick={() => setShowCreate(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={saving}>
                  {saving ? 'Posting...' : 'Post Vacancy →'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
