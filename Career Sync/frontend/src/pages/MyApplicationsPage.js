import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';

const API = process.env.REACT_APP_API_URL || '';

const STEP_ICONS = ['👀', '📝', '💻', '🔧', '🤝', '🎉'];

export default function MyApplicationsPage({ toast }) {
  const { onStepUpdate } = useSocket();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    loadApps();
    const off = onStepUpdate((data) => {
      toast(`Step updated for "${data.jobTitle}" — ${data.action === 'pass' ? '✅ Passed!' : '❌ Rejected'}`, data.action === 'pass' ? 'success' : 'error');
      loadApps();
    });
    return off;
  }, []);

  const loadApps = async () => {
    setLoading(true);
    const r = await axios.get(`${API}/api/jobs/my-applications`);
    setApps(r.data);
    setLoading(false);
  };

  const statusColor = (s) => ({ active: 'var(--blue)', rejected: 'var(--red)', hired: 'var(--teal)', pending: 'var(--amber)' }[s] || 'var(--t2)');

  return (
    <div className="page-wrap">
      <div className="page-header">
        <h1 className="page-title">My Applications</h1>
        <p className="page-sub">Track your progress through each hiring pipeline</p>
      </div>

      {loading && <div className="spinner spinner-lg" />}

      {!loading && apps.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <div className="empty-title">No applications yet</div>
          <div className="empty-sub">Browse open jobs and apply to start your journey</div>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {apps.map(({ job, application }) => {
          const isExpanded = expanded === application._id;
          const overallStatus = application.status;
          return (
            <div key={application._id} className="card">
              {/* Header */}
              <div style={{ padding: '18px 22px', display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                    <h3 style={{ fontSize: 16, fontWeight: 600 }}>{job.title}</h3>
                    <span className={`badge badge-${overallStatus}`}>{overallStatus.charAt(0).toUpperCase() + overallStatus.slice(1)}</span>
                  </div>
                  <div style={{ fontSize: 13.5, color: 'var(--blue)', fontWeight: 500, marginBottom: 6 }}>{job.company}</div>
                  <div style={{ display: 'flex', gap: 16, fontSize: 12.5, color: 'var(--t2)' }}>
                    <span>📍 {job.location}</span>
                    <span>💰 {job.salary}</span>
                    <span>👤 {job.mentor?.name}</span>
                  </div>
                </div>
                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  {overallStatus !== 'rejected' && overallStatus !== 'hired' && (
                    <div style={{ fontSize: 13, color: 'var(--t2)', marginBottom: 8 }}>
                      Step <span style={{ color: statusColor(overallStatus), fontWeight: 700 }}>{application.currentStep}</span>/6
                    </div>
                  )}
                  <button className="btn btn-sm btn-ghost" onClick={() => setExpanded(isExpanded ? null : application._id)}>
                    {isExpanded ? 'Hide Details ↑' : 'View Pipeline ↓'}
                  </button>
                </div>
              </div>

              {/* Mini progress bar */}
              {overallStatus !== 'rejected' && (
                <div style={{ padding: '0 22px 14px' }}>
                  <div style={{ display: 'flex', gap: 4 }}>
                    {[1,2,3,4,5,6].map(n => {
                      const stepData = application.steps?.find(s => s.step === n);
                      const st = stepData?.status || 'pending';
                      return (
                        <div key={n} style={{
                          flex: 1, height: 4, borderRadius: 2,
                          background: st === 'passed' ? 'var(--teal)' : st === 'active' ? 'var(--blue)' : st === 'rejected' ? 'var(--red)' : 'var(--b2)',
                          transition: 'background .4s'
                        }} />
                      );
                    })}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--t3)', marginTop: 4 }}>
                    <span>Applied</span><span>Offer</span>
                  </div>
                </div>
              )}

              {overallStatus === 'rejected' && (
                <div style={{ margin: '0 22px 18px', background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)', borderRadius: 'var(--r)', padding: '12px 16px' }}>
                  <div style={{ color: 'var(--red)', fontSize: 13.5, fontWeight: 600, marginBottom: 4 }}>❌ Application Closed</div>
                  {application.steps?.find(s => s.status === 'rejected')?.mentorNote && (
                    <div style={{ fontSize: 13, color: 'var(--t2)' }}>
                      Mentor note: {application.steps.find(s => s.status === 'rejected').mentorNote}
                    </div>
                  )}
                </div>
              )}

              {overallStatus === 'hired' && (
                <div style={{ margin: '0 22px 18px', background: 'rgba(15,185,129,0.06)', border: '1px solid rgba(15,185,129,0.2)', borderRadius: 'var(--r)', padding: '12px 16px' }}>
                  <div style={{ color: 'var(--teal)', fontSize: 13.5, fontWeight: 600 }}>🎉 Congratulations! You've been selected for {job.title}</div>
                </div>
              )}

              {/* Expanded pipeline */}
              {isExpanded && (
                <div style={{ padding: '0 22px 20px', borderTop: '1px solid var(--b)', paddingTop: 20, marginTop: 4 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--t2)', textTransform: 'uppercase', letterSpacing: '.7px', marginBottom: 16 }}>Hiring Pipeline</div>
                  <div className="pipeline">
                    {(application.steps || []).map((step, i) => {
                      const st = step.status || 'pending';
                      return (
                        <div key={step.step} className="pipeline-step">
                          <div className={`step-circle ${st}`}>
                            {st === 'passed' ? '✓' : st === 'rejected' ? '✕' : STEP_ICONS[i] || step.step}
                          </div>
                          <div className="step-content">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                              <div className="step-title">{step.title}</div>
                              <span className={`badge badge-${st}`} style={{ fontSize: 10 }}>{st}</span>
                            </div>
                            {step.mentorNote && <div className="step-note">💬 Mentor: {step.mentorNote}</div>}
                            {step.updatedAt && <div style={{ fontSize: 11, color: 'var(--t3)', marginTop: 4 }}>Updated {new Date(step.updatedAt).toLocaleDateString()}</div>}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
