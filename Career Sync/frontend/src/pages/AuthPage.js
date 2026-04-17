import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login, signup } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState('login'); // login | signup
  const [role, setRole] = useState('user');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    name: '', email: '', password: '', confirmPassword: '',
    designation: '', company: '', bio: '', expertise: ''
  });

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (mode === 'signup' && form.password !== form.confirmPassword)
      return setError('Passwords do not match');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        await signup({
          name: form.name, email: form.email, password: form.password, role,
          ...(role === 'mentor' && {
            designation: form.designation, company: form.company,
            bio: form.bio, expertise: form.expertise.split(',').map(s => s.trim()).filter(Boolean)
          })
        });
      }
      navigate(role === 'mentor' ? '/mentor/dashboard' : '/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-page">
      <div className="auth-bg" />
      <div className="auth-box">
        <div className="auth-logo">
          <div className="logo-mark">
            <div className="logo-icon">✦</div>
            EduPath
          </div>
          <span className="logo-badge" style={{ display: 'inline-block', marginTop: 8 }}>Career Intelligence Platform</span>
        </div>

        <h1 className="auth-title">{mode === 'login' ? 'Welcome back' : 'Create your account'}</h1>
        <p className="auth-sub">{mode === 'login' ? 'Sign in to continue your journey' : 'Join thousands building their careers'}</p>

        {mode === 'signup' && (
          <div className="role-tabs">
            <div className={`role-tab${role === 'user' ? ' active' : ''}`} onClick={() => setRole('user')}>
              🎓 Student / Job Seeker
            </div>
            <div className={`role-tab${role === 'mentor' ? ' active' : ''}`} onClick={() => setRole('mentor')}>
              🏆 Mentor / Recruiter
            </div>
          </div>
        )}

        {error && <div className="error-msg">⚠ {error}</div>}

        <form onSubmit={submit}>
          {mode === 'signup' && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-input" placeholder="Your full name" value={form.name} onChange={e => set('name', e.target.value)} required />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input className="form-input" type="email" placeholder="you@example.com" value={form.email} onChange={e => set('email', e.target.value)} required />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input className="form-input" type="password" placeholder="••••••••" value={form.password} onChange={e => set('password', e.target.value)} required />
          </div>

          {mode === 'signup' && (
            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input className="form-input" type="password" placeholder="••••••••" value={form.confirmPassword} onChange={e => set('confirmPassword', e.target.value)} required />
            </div>
          )}

          {mode === 'signup' && role === 'mentor' && (
            <>
              <div className="input-row">
                <div className="form-group">
                  <label className="form-label">Designation</label>
                  <input className="form-input" placeholder="e.g. Senior Engineer" value={form.designation} onChange={e => set('designation', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Company</label>
                  <input className="form-input" placeholder="e.g. Google India" value={form.company} onChange={e => set('company', e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Expertise (comma-separated)</label>
                <input className="form-input" placeholder="e.g. Data Science, ML, Python" value={form.expertise} onChange={e => set('expertise', e.target.value)} />
              </div>
              <div className="form-group">
                <label className="form-label">Bio</label>
                <textarea className="form-textarea" placeholder="Brief professional bio..." value={form.bio} onChange={e => set('bio', e.target.value)} style={{ minHeight: 70 }} />
              </div>
            </>
          )}

          <button className="btn btn-primary w-full" type="submit" disabled={loading} style={{ width: '100%', padding: '12px', marginTop: 4, fontSize: 14 }}>
            {loading ? <><span className="spinner" style={{ width: 16, height: 16 }} /> Processing...</> : mode === 'login' ? 'Sign In →' : 'Create Account →'}
          </button>
        </form>

        <div className="auth-footer">
          {mode === 'login' ? <>New to EduPath? <span className="auth-link" onClick={() => { setMode('signup'); setError(''); }}>Create account</span></> : <>Already have an account? <span className="auth-link" onClick={() => { setMode('login'); setError(''); }}>Sign in</span></>}
        </div>
      </div>
    </div>
  );
}
