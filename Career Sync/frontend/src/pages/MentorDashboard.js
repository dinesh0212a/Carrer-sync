import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const API = process.env.REACT_APP_API_URL || '';

export default function MentorDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${API}/api/jobs/mentor`).then(r => setJobs(r.data)).finally(() => setLoading(false));
  }, []);

  const totalJobs = jobs.length;
  const openJobs = jobs.filter(j => j.status === 'open').length;
  const totalApps = jobs.reduce((s, j) => s + (j.applications?.length || 0), 0);
  const totalHired = jobs.reduce((s, j) => s + (j.applications?.filter(a => a.status === 'hired').length || 0), 0);
  const firstName = user?.name?.split(' ')[0];

  return (
    <div className="page-wrap">
      <div className="page-header">
        <h1 className="page-title">Mentor Dashboard</h1>
        <p className="page-sub">Welcome back, {firstName} · {user?.designation} at {user?.company}</p>
      </div>

      {loading ? <div className="spinner spinner-lg" /> : (
        <>
          <div className="stats-row">
            <div className="stat-card">
              <div className="stat-label">Total Vacancies</div>
              <div className="stat-val stat-blue">{totalJobs}</div>
              <div className="stat-sub">{openJobs} currently open</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Total Applicants</div>
              <div className="stat-val stat-amber">{totalApps}</div>
              <div className="stat-sub">across all jobs</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Students Hired</div>
              <div className="stat-val stat-teal">{totalHired}</div>
              <div className="stat-sub">successfully placed</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Pending Actions</div>
              <div className="stat-val" style={{ color: 'var(--red)' }}>
                {jobs.reduce((s, j) => s + (j.applications?.filter(a => a.status === 'active').length || 0), 0)}
              </div>
              <div className="stat-sub">need step update</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14, marginBottom: 28 }}>
            {[
              { icon: '📢', label: 'Post Vacancy', sub: 'Create a new job opening', action: () => navigate('/mentor/jobs'), color: 'var(--blue)' },
              { icon: '👥', label: 'Review Applications', sub: `${totalApps} applicants`, action: () => navigate('/mentor/applications'), color: 'var(--amber)' },
              { icon: '💬', label: 'Messages', sub: 'Chat with students', action: () => navigate('/chat'), color: 'var(--teal)' },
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

          <div className="card">
            <div className="card-header">
              <span style={{ fontWeight: 600 }}>Active Vacancies</span>
              <button className="btn btn-sm btn-ghost" onClick={() => navigate('/mentor/jobs')}>Manage →</button>
            </div>
            <div className="card-body">
              {jobs.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--t2)', fontSize: 13.5 }}>
                  No jobs posted yet. <span style={{ color: 'var(--blue)', cursor: 'pointer' }} onClick={() => navigate('/mentor/jobs')}>Post your first vacancy →</span>
                </div>
              ) : (
                <div className="table-wrap">
                  <table>
                    <thead>
                      <tr><th>Title</th><th>Company</th><th>Status</th><th>Applicants</th><th>Hired</th></tr>
                    </thead>
                    <tbody>
                      {jobs.map(job => (
                        <tr key={job._id} style={{ cursor: 'pointer' }} onClick={() => navigate('/mentor/applications')}>
                          <td style={{ fontWeight: 600 }}>{job.title}</td>
                          <td style={{ color: 'var(--blue)' }}>{job.company}</td>
                          <td><span className={`badge badge-${job.status}`}>{job.status}</span></td>
                          <td>{job.applications?.length || 0}</td>
                          <td style={{ color: 'var(--teal)', fontWeight: 600 }}>{job.applications?.filter(a => a.status === 'hired').length || 0}</td>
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
    </div>
  );
}
