
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  FilePlus2,
  LogOut,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { leaveApi } from '../services/api';

import './EmployeeDashboard.css';

const initialForm = {
  startDate: '',
  endDate: '',
  reason: '',
};

const emptySummary = {
  total: 0,
  pending: 0,
  approved: 0,
  rejected: 0,
};

function formatDate(value) {
  if (!value) return '—';

  const [year, month, day] = value.slice(0, 10)
    .split('-')
    .map(Number);

  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));
}

function EmployeeDashboard() {
  const navigate = useNavigate();

  const { token, user, logout } = useAuth();

  const [summary, setSummary] = useState(emptySummary);
  const [requests, setRequests] = useState([]);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 8,
    total: 0,
    totalPages: 0,
  });

  const [page, setPage] = useState(1);
  const [form, setForm] = useState(initialForm);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [refreshKey, setRefreshKey] = useState(0);

  // Load employee dashboard data
  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError('');

      try {
        const [listData, summaryData] = await Promise.all([
          leaveApi.getAll(token, {
            page,
            limit: 8,
          }),
          leaveApi.getSummary(token),
        ]);

        if (!active) return;

        setRequests(listData.requests || []);
        setPagination(listData.pagination);
        setSummary(summaryData.summary || emptySummary);

      } catch (err) {
        if (active) {
          setError(err.message || 'Unable to load dashboard.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      active = false;
    };
  }, [token, page, refreshKey]);

  const handleFormChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError('');
  };

  // Submit new leave request
  const handleSubmit = async (event) => {
    event.preventDefault();

    setError('');
    setNotice('');

    if (form.endDate < form.startDate) {
      setError('End date cannot be earlier than start date.');
      return;
    }

    if (form.reason.trim().length < 5) {
      setError('Please provide a reason with at least 5 characters.');
      return;
    }

    if (form.reason.trim().length > 500) {
      setError('Reason cannot exceed 500 characters.');
      return;
    }

    setSubmitting(true);

    try {
      const result = await leaveApi.create(token, {
        startDate: form.startDate,
        endDate: form.endDate,
        reason: form.reason.trim(),
      });

      setForm(initialForm);
      setPage(1);

      setNotice(result.message);

      setRefreshKey((previous) => previous + 1);

    } catch (err) {
      setError(
        err.message || 'Unable to submit leave request.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const statCards = [
    {
      label: 'TOTAL REQUESTS',
      value: summary.total,
      description: 'Your applications',
      icon: FilePlus2,
      style: 'total',
    },
    {
      label: 'PENDING',
      value: summary.pending,
      description: 'Awaiting decision',
      icon: Clock3,
      style: 'pending',
    },
    {
      label: 'APPROVED',
      value: summary.approved,
      description: 'Accepted requests',
      icon: Check,
      style: 'approved',
    },
    {
      label: 'REJECTED',
      value: summary.rejected,
      description: 'Declined requests',
      icon: X,
      style: 'rejected',
    },
  ];

  return (
    <main className="employee-layout">

      {/* Sidebar */}

      <aside className="employee-sidebar">

        <div className="employee-brand">
          <div className="employee-brand-mark">P/O</div>

          <div>
            <strong>PEOPLE</strong>
            <span>OPERATIONS</span>
          </div>
        </div>

        <div className="employee-sidebar-label">
          MY WORKSPACE
        </div>

        <nav className="employee-navigation">

          <a href="#overview" className="employee-nav-link active">
            <Activity size={18} />
            <span>Overview</span>
          </a>

          <a href="#apply-leave" className="employee-nav-link">
            <FilePlus2 size={18} />
            <span>Apply for leave</span>
          </a>

          <a href="#leave-history" className="employee-nav-link">
            <CalendarDays size={18} />
            <span>My requests</span>
          </a>

        </nav>

        <div className="employee-sidebar-bottom">

          <div className="employee-security">
            <ShieldCheck size={20} />

            <div>
              <strong>Private workspace</strong>
              <span>Your requests are protected</span>
            </div>
          </div>

          <button
            className="employee-logout"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Sign out
          </button>

        </div>
      </aside>

      {/* Main Dashboard */}

      <section className="employee-main">

        <header className="employee-topbar">

          <div className="employee-topbar-label">
            <span className="employee-live-dot" />
            PEOPLE OPERATIONS / EMPLOYEE PORTAL
          </div>

          <div className="employee-profile">

            <div className="employee-avatar">
              {(user?.name || 'E').charAt(0).toUpperCase()}
            </div>

            <div className="employee-profile-info">
              <strong>{user?.name || 'Employee'}</strong>
              <span>Employee workspace</span>
            </div>

            <button
              className="employee-mobile-logout"
              onClick={handleLogout}
              aria-label="Sign out"
            >
              <LogOut size={18} />
            </button>

          </div>

        </header>

        <div className="employee-content" id="overview">

          {/* Welcome Section */}

          <section className="employee-welcome">

            <div>
              <div className="employee-eyebrow">
                PERSONAL WORKSPACE / OVERVIEW
              </div>

              <h1>
                Welcome back, {user?.name?.split(' ')[0] || 'Employee'}.
              </h1>

              <p>
                Manage your time away and keep track of your
                leave applications.
              </p>
            </div>

            <div className="welcome-decoration">
              <CalendarDays size={48} strokeWidth={1} />
            </div>

          </section>

          {/* Notifications */}

          {error && (
            <div className="employee-alert employee-error" role="alert">
              <X size={17} />
              {error}
            </div>
          )}

          {notice && (
            <div className="employee-alert employee-success" role="status">
              <Check size={17} />
              {notice}
            </div>
          )}

          {/* Statistics */}

          <section className="employee-stats">

            {statCards.map((item) => {

              const Icon = item.icon;

              return (
                <article
                  className={`employee-stat-card ${item.style}`}
                  key={item.label}
                >

                  <div className="employee-stat-top">
                    <span>{item.label}</span>

                    <div className="employee-stat-icon">
                      <Icon size={19} />
                    </div>
                  </div>

                  <div className="employee-stat-value">
                    {loading ? '—' : item.value}
                  </div>

                  <div className="employee-stat-description">
                    {item.description}
                  </div>

                </article>
              );
            })}

          </section>

          {/* Application Form */}

          <section className="employee-apply-section" id="apply-leave">

            <div className="employee-section-heading">

              <div>
                <div className="employee-section-label">
                  NEW APPLICATION
                </div>

                <h2>Plan your time away.</h2>

                <p>
                  Submit a leave request for administrative review.
                </p>
              </div>

              <div className="employee-form-icon">
                <FilePlus2 size={23} />
              </div>

            </div>

            <form
              className="employee-leave-form"
              onSubmit={handleSubmit}
            >

              <div className="employee-form-grid">

                <div className="employee-field">
                  <label htmlFor="startDate">
                    START DATE
                  </label>

                  <input
                    id="startDate"
                    name="startDate"
                    type="date"
                    value={form.startDate}
                    onChange={handleFormChange}
                    required
                  />
                </div>

                <div className="employee-field">
                  <label htmlFor="endDate">
                    END DATE
                  </label>

                  <input
                    id="endDate"
                    name="endDate"
                    type="date"
                    min={form.startDate || undefined}
                    value={form.endDate}
                    onChange={handleFormChange}
                    required
                  />
                </div>

              </div>

              <div className="employee-field">
                <label htmlFor="reason">
                  REASON FOR LEAVE
                </label>

                <textarea
                  id="reason"
                  name="reason"
                  rows="3"
                  maxLength="500"
                  minLength="5"
                  placeholder="Briefly explain your reason for leave..."
                  value={form.reason}
                  onChange={handleFormChange}
                  required
                />

                <span className="reason-count">
                  {form.reason.length}/500 characters
                </span>
              </div>

              <div className="employee-form-bottom">

                <p>
                  Your application will remain pending until reviewed.
                </p>

                <button
                  className="employee-submit-button"
                  type="submit"
                  disabled={submitting}
                >
                  {submitting
                    ? 'SUBMITTING...'
                    : 'SUBMIT REQUEST'}

                  {!submitting && <ArrowUpRight size={18} />}
                </button>

              </div>

            </form>

          </section>

          {/* Leave History */}

          <section
            className="employee-history-section"
            id="leave-history"
          >

            <div className="employee-section-heading">

              <div>
                <div className="employee-section-label">
                  APPLICATION RECORDS
                </div>

                <h2>Your leave history.</h2>

                <p>
                  Track every leave request and its current status.
                </p>
              </div>

              <button
                className="employee-refresh-button"
                onClick={() => setRefreshKey((value) => value + 1)}
                disabled={loading}
              >
                <RefreshCw size={15} />
                Refresh
              </button>

            </div>

            <div className="employee-history-table-wrap">

              <table className="employee-history-table">

                <thead>
                  <tr>
                    <th>REQUEST</th>
                    <th>LEAVE PERIOD</th>
                    <th>REASON</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody>

                  {loading ? (

                    <tr>
                      <td colSpan="4" className="employee-table-message">
                        Loading your leave history...
                      </td>
                    </tr>

                  ) : requests.length === 0 ? (

                    <tr>
                      <td colSpan="4" className="employee-table-message">
                        No leave applications found. Submit your first request above.
                      </td>
                    </tr>

                  ) : (

                    requests.map((request) => (

                      <tr key={request.id}>

                        <td>
                          <div className="employee-request-id">
                            <span>REQUEST</span>
                            <strong>#{request.id}</strong>
                          </div>
                        </td>

                        <td>
                          <div className="employee-date-cell">
                            <strong>{formatDate(request.start_date)}</strong>
                            <span>to {formatDate(request.end_date)}</span>
                          </div>
                        </td>

                        <td>
                          <div className="employee-reason-cell">
                            {request.reason}
                          </div>
                        </td>

                        <td>
                          <span className={`employee-status-pill ${request.status}`}>
                            <span />
                            {request.status}
                          </span>
                        </td>

                      </tr>

                    ))

                  )}

                </tbody>

              </table>

            </div>

            <div className="employee-table-footer">

              <span>
                Showing {requests.length} of {pagination.total} requests
              </span>

              <div className="employee-pagination">

                <button
                  onClick={() => setPage((value) => Math.max(1, value - 1))}
                  disabled={page <= 1 || loading}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={17} />
                </button>

                <span>
                  {pagination.page || page} / {Math.max(1, pagination.totalPages)}
                </span>

                <button
                  onClick={() => setPage((value) => value + 1)}
                  disabled={loading || page >= pagination.totalPages}
                  aria-label="Next page"
                >
                  <ChevronRight size={17} />
                </button>

              </div>

            </div>

          </section>

          <footer className="employee-footer">
            <span>PEOPLE OPERATIONS / EMPLOYEE MANAGEMENT</span>
            <span>YOUR WORKSPACE, YOUR TIME.</span>
          </footer>

        </div>

      </section>

    </main>
  );
}

export default EmployeeDashboard;
