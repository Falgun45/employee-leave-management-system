
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import './Login.css';

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setSubmitting(true);

    try {
      const result = await login({
        email: email.trim(),
        password,
      });

      if (result.user.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/employee', { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login-shell">
      <section className="login-visual">
        <div className="visual-topbar">
          <div className="brand-mark">P/O</div>
          <span className="visual-label">PEOPLE OPERATIONS / 01</span>
        </div>

        <div className="visual-content">
          <div className="eyebrow">
            <span className="status-dot" />
            WORK, WITH ROOM TO BREATHE
          </div>

          <h1>
            Time away.
            <br />
            <span>Handled better.</span>
          </h1>

          <p className="visual-description">
            A considered workspace for managing employee
            leave requests, decisions and everything in between.
          </p>

          <div className="workflow-card">
            <div className="workflow-heading">
              <span>THE WORKFLOW</span>
              <span>01 — 03</span>
            </div>

            <div className="workflow-track">
              <div className="workflow-step active">
                <span className="workflow-number">01</span>
                <span>REQUEST</span>
              </div>

              <div className="workflow-line" />

              <div className="workflow-step">
                <span className="workflow-number">02</span>
                <span>REVIEW</span>
              </div>

              <div className="workflow-line" />

              <div className="workflow-step">
                <span className="workflow-number">03</span>
                <span>RESOLVE</span>
              </div>
            </div>
          </div>
        </div>

        <div className="visual-footer">
          <span>DESIGNED FOR PEOPLE, BUILT FOR CLARITY.</span>
          <span>EST. 2026</span>
        </div>

        <div className="decorative-orbit" />
      </section>

      <section className="login-panel">
        <div className="panel-top">
          <span>WORKSPACE ACCESS</span>
          <span className="secure-label">
            <ShieldCheck size={15} />
            SECURE SIGN IN
          </span>
        </div>

        <div className="login-form-wrap">
          <div className="form-index">WELCOME BACK / 001</div>

          <h2>Good to have you here.</h2>

          <p className="form-description">
            Sign in with your registered credentials
            to access your workspace.
          </p>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="field-group">
              <label htmlFor="email">WORK EMAIL</label>

              <div className="input-wrap">
                <Mail size={18} />
                <input
                  id="email"
                  type="email"
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="username"
                  required
                  maxLength={255}
                />
              </div>
            </div>

            <div className="field-group">
              <label htmlFor="password">PASSWORD</label>

              <div className="input-wrap">
                <LockKeyhole size={18} />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="current-password"
                  required
                  minLength={8}
                  maxLength={128}
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={submitting}
            >
              <span>{submitting ? 'AUTHENTICATING...' : 'ENTER WORKSPACE'}</span>
              {!submitting && <ArrowUpRight size={19} />}
            </button>
          </form>

          <div className="form-security">
            <ShieldCheck size={17} />
            <span>Your session is protected with secure authentication.</span>
          </div>
        </div>

        <div className="panel-footer">
          <span>PEOPLE OPERATIONS SYSTEM</span>
          <span>VERSION 1.0</span>
        </div>
      </section>
    </main>
  );
}

export default Login;
