
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  Activity,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  Filter,
  LogOut,
  RefreshCw,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { leaveApi } from '../services/api';

import './AdminDashboard.css';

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

function AdminDashboard() {
  const navigate = useNavigate();

  const { token, user, logout } = useAuth();

  const [requests, setRequests] = useState([]);

  const [summary, setSummary] = useState(emptySummary);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 8,
    total: 0,
    totalPages: 0,
  });

  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [refreshKey, setRefreshKey] = useState(0);

  // Load dashboard data
  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError('');

      try {
        const filters = {
          page,
          limit: 8,
        };

        if (statusFilter !== 'all') {
          filters.status = statusFilter;
        }

        const [listData, summaryData] = await Promise.all([
          leaveApi.getAll(token, filters),
          leaveApi.getSummary(token),
        ]);

        if (!active) return;

        setRequests(listData.requests || []);
        setPagination(listData.pagination);
        setSummary(summaryData.summary || emptySummary);

      } catch (err) {
        if (active) {
          setError(
            err.message || 'Unable to load dashboard data.'
          );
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
  }, [token, page, statusFilter, refreshKey]);

  // Filter requests by status
  const handleStatusFilter = (value) => {
    setStatusFilter(value);
    setPage(1);
    setNotice('');
  };

  // Approve or reject a leave request
  const handleDecision = async (id, status) => {
    const action = status === 'approved' ? 'approve' : 'reject';

    const confirmed = window.confirm(
      `Are you sure you want to ${action} this leave request?`
    );

    if (!confirmed) return;

    setProcessingId(id);
    setError('');
    setNotice('');

    try {
      const result = await leaveApi.updateStatus(
        token,
        id,
        status
      );

      setNotice(result.message);
      setRefreshKey((value) => value + 1);

    } catch (err) {
      setError(
        err.message || 'Unable to update leave status.'
      );
    } finally {
      setProcessingId(null);
    }
  };

  // Admin logout
  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  // Dashboard statistic cards
  const statCards = [
    {
      label: 'TOTAL REQUESTS',
      value: summary.total,
      icon: ClipboardList,
      style: 'total',
      description: 'All applications',
    },
    {
      label: 'PENDING',
      value: summary.pending,
      icon: Clock3,
      style: 'pending',
      description: 'Awaiting review',
    },
    {
      label: 'APPROVED',
      value: summary.approved,
      icon: Check,
      style: 'approved',
      description: 'Accepted requests',
    },
    {
      label: 'REJECTED',
      value: summary.rejected,
      icon: X,
      style: 'rejected',
      description: 'Declined requests',
    },
  ];

  return (
    <main className="admin-layout">

      {/* SIDEBAR */}

      <aside className="admin-sidebar">

        <div className="admin-brand">
          <div className="admin-brand-mark">P/O</div>

          <div>
            <strong>PEOPLE</strong>
            <span>OPERATIONS</span>
          </div>
        </div>

        <div className="sidebar-section-label">
          WORKSPACE
        </div>

        <nav className="admin-navigation">

          <a href="#overview" className="admin-nav-link active">
            <Activity size={18} />
            <span>Overview</span>
          </a>

          <a href="#requests" className="admin-nav-link">
            <ClipboardList size={18} />
            <span>Leave requests</span>
          </a>

        </nav>

        <div className="sidebar-bottom">

          <div className="sidebar-security">
            <ShieldCheck size={21} />

            <div>
              <strong>Protected workspace</strong>
              <span>Admin access enabled</span>
            </div>
          </div>

          <button
            className="sidebar-logout"
            type="button"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Sign out
          </button>

        </div>

      </aside>

      {/* MAIN DASHBOARD */}

      <section className="admin-main">

        {/* TOP BAR */}

        <header className="admin-topbar">

          <div className="admin-topbar-left">
            <span className="topbar-indicator" />
            <span>PEOPLE OPERATIONS / ADMIN CONSOLE</span>
          </div>

          <div className="admin-profile">

            <div className="admin-profile-avatar">
              {(user?.name || 'A').charAt(0).toUpperCase()}
            </div>

            <div className="admin-profile-info">
              <strong>
                {user?.name || 'Administrator'}
              </strong>

              <span>Administrator</span>
            </div>

            {/* TOP RIGHT SIGN OUT BUTTON */}

            <button
              className="topbar-logout"
              type="button"
              onClick={handleLogout}
              aria-label="Sign out from admin account"
            >
              <LogOut size={16} />
              <span>Sign out</span>
            </button>

          </div>

        </header>

        {/* DASHBOARD CONTENT */}

        <div className="admin-content" id="overview">

          {/* PAGE HEADING */}

          <div className="admin-page-heading">

            <div>
              <div className="admin-eyebrow">
                <span>OVERVIEW</span>
                <span className="eyebrow-line" />
                <span>2026 / 01</span>
              </div>

              <h1>Request intelligence.</h1>

              <p>
                Review employee applications and manage leave decisions.
              </p>
            </div>

            <button
              className="refresh-button"
              type="button"
              onClick={() => setRefreshKey((value) => value + 1)}
              disabled={loading}
            >
              <RefreshCw size={16} />
              Refresh data
            </button>

          </div>

          {/* ALERT MESSAGES */}

          {error && (
            <div className="admin-alert error-alert" role="alert">
              <X size={17} />
              {error}
            </div>
          )}

          {notice && (
            <div className="admin-alert success-alert" role="status">
              <Check size={17} />
              {notice}
            </div>
          )}

          {/* STATISTICS */}

          <section className="admin-stats">

            {statCards.map((item) => {
              const Icon = item.icon;

              return (
                <article
                  className={`stat-card ${item.style}`}
                  key={item.label}
                >

                  <div className="stat-card-top">
                    <span>{item.label}</span>

                    <div className="stat-icon">
                      <Icon size={19} />
                    </div>
                  </div>

                  <div className="stat-value">
                    {loading ? '—' : item.value}
                  </div>

                  <div className="stat-description">
                    {item.description}
                  </div>

                </article>
              );
            })}

          </section>

          {/* LEAVE REQUEST MANAGEMENT */}

          <section className="request-section" id="requests">

            <div className="request-section-heading">

              <div>
                <div className="section-overline">
                  APPLICATION MANAGEMENT
                </div>

                <h2>Leave request queue</h2>

                <p>
                  Review employee submissions and take action.
                </p>
              </div>

              <div className="request-count">
                <Users size={17} />
                <span>{pagination.total} RECORDS</span>
              </div>

            </div>

            {/* FILTER TOOLBAR */}

            <div className="request-toolbar">

              <div className="toolbar-title">
                <CalendarDays size={17} />
                <span>ALL APPLICATIONS</span>
              </div>

              <label className="status-filter">

                <Filter size={16} />

                <select
                  value={statusFilter}
                  onChange={(event) =>
                    handleStatusFilter(event.target.value)
                  }
                  aria-label="Filter requests by status"
                >
                  <option value="all">All statuses</option>
                  <option value="pending">Pending</option>
                  <option value="approved">Approved</option>
                  <option value="rejected">Rejected</option>
                </select>

              </label>

            </div>

            {/* REQUEST TABLE */}

            <div className="request-table-wrap">

              <table className="request-table">

                <thead>
                  <tr>
                    <th>EMPLOYEE</th>
                    <th>LEAVE PERIOD</th>
                    <th>REASON</th>
                    <th>STATUS</th>
                    <th>ACTION</th>
                  </tr>
                </thead>

                <tbody>

                  {loading ? (

                    <tr>
                      <td colSpan="5" className="table-message">
                        Loading leave applications...
                      </td>
                    </tr>

                  ) : requests.length === 0 ? (

                    <tr>
                      <td colSpan="5" className="table-message">
                        No leave requests found for this filter.
                      </td>
                    </tr>

                  ) : (

                    requests.map((request) => (

                      <tr key={request.id}>

                        <td>
                          <div className="employee-cell">

                            <div className="employee-avatar">
                              {request.employee_name
                                ?.charAt(0)
                                .toUpperCase() || 'E'}
                            </div>

                            <div>
                              <strong>
                                {request.employee_name}
                              </strong>

                              <span>
                                {request.employee_email}
                              </span>
                            </div>

                          </div>
                        </td>

                        <td>
                          <div className="date-cell">
                            <strong>
                              {formatDate(request.start_date)}
                            </strong>

                            <span>
                              to {formatDate(request.end_date)}
                            </span>
                          </div>
                        </td>

                        <td>
                          <div
                            className="reason-cell"
                            title={request.reason}
                          >
                            {request.reason}
                          </div>
                        </td>

                        <td>
                          <span
                            className={`status-pill ${request.status}`}
                          >
                            <span />
                            {request.status}
                          </span>
                        </td>

                        <td>

                          {request.status === 'pending' ? (

                            <div className="decision-actions">

                              <button
                                className="approve-button"
                                type="button"
                                disabled={processingId === request.id}
                                onClick={() =>
                                  handleDecision(request.id, 'approved')
                                }
                                title="Approve request"
                              >
                                <Check size={15} />
                                Approve
                              </button>

                              <button
                                className="reject-button"
                                type="button"
                                disabled={processingId === request.id}
                                onClick={() =>
                                  handleDecision(request.id, 'rejected')
                                }
                                title="Reject request"
                              >
                                <X size={15} />
                                Reject
                              </button>

                            </div>

                          ) : (

                            <span className="processed-label">
                              <ShieldCheck size={15} />
                              Processed
                            </span>

                          )}

                        </td>

                      </tr>

                    ))

                  )}

                </tbody>

              </table>

            </div>

            {/* PAGINATION */}

            <div className="table-footer">

              <span>
                Showing {requests.length} of {pagination.total} applications
              </span>

              <div className="pagination-controls">

                <button
                  type="button"
                  onClick={() =>
                    setPage((value) => Math.max(1, value - 1))
                  }
                  disabled={page <= 1 || loading}
                  aria-label="Previous page"
                >
                  <ChevronLeft size={17} />
                </button>

                <span>
                  {pagination.page || page} / {Math.max(1, pagination.totalPages)}
                </span>

                <button
                  type="button"
                  onClick={() => setPage((value) => value + 1)}
                  disabled={
                    loading ||
                    page >= pagination.totalPages
                  }
                  aria-label="Next page"
                >
                  <ChevronRight size={17} />
                </button>

              </div>

            </div>

          </section>

          {/* FOOTER */}

          <footer className="admin-footer">
            <span>PEOPLE OPERATIONS / MANAGEMENT SYSTEM</span>
            <span>SECURE ADMIN ENVIRONMENT</span>
          </footer>

        </div>

      </section>

    </main>
  );
}

export default AdminDashboard;
