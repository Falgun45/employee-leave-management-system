
-- ============================================
-- EMPLOYEE LEAVE MANAGEMENT SYSTEM
-- Database: PostgreSQL
-- ============================================

BEGIN;

-- USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'employee'
        CHECK (role IN ('employee', 'admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- LEAVE REQUESTS TABLE
CREATE TABLE IF NOT EXISTS leave_requests (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT valid_leave_dates
        CHECK (end_date >= start_date)
);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_leave_requests_user_id
ON leave_requests(user_id);

CREATE INDEX IF NOT EXISTS idx_leave_requests_status
ON leave_requests(status);

COMMIT;
