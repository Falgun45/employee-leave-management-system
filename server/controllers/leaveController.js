
const pool = require('../config/db');

// ==========================================
// 1. EMPLOYEE: SUBMIT LEAVE REQUEST
// POST /api/leaves
// ==========================================

const createLeaveRequest = async (req, res, next) => {
    const { startDate, endDate, reason } = req.body;
    const userId = req.user.id;

    let client;

    try {
        client = await pool.connect();

        await client.query('BEGIN');

        // Serialize leave submissions for the same employee.
        // This prevents simultaneous overlapping requests.
        await client.query(
            'SELECT pg_advisory_xact_lock($1::bigint)',
            [userId]
        );

        // Check for overlapping pending or approved leaves
        const overlap = await client.query(
            `SELECT id
             FROM leave_requests
             WHERE user_id = $1
               AND status IN ('pending', 'approved')
               AND start_date <= $2::date
               AND end_date >= $3::date
             LIMIT 1`,
            [userId, endDate, startDate]
        );

        if (overlap.rows.length > 0) {
            await client.query('ROLLBACK');

            return res.status(409).json({
                success: false,
                message: 'You already have a pending or approved leave request for overlapping dates.'
            });
        }

        // Insert new leave request
        const result = await client.query(
            `INSERT INTO leave_requests
                (user_id, start_date, end_date, reason)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [userId, startDate, endDate, reason.trim()]
        );

        await client.query('COMMIT');

        return res.status(201).json({
            success: true,
            message: 'Leave request submitted successfully.',
            leave: result.rows[0]
        });

    } catch (error) {
        if (client) {
            await client.query('ROLLBACK').catch(() => {});
        }

        next(error);

    } finally {
        if (client) {
            client.release();
        }
    }
};


// ==========================================
// 2. FETCH LEAVE REQUESTS
// GET /api/leaves
// ==========================================

const getLeaveRequests = async (req, res, next) => {
    try {
        const { status } = req.query;

        // Pagination (bonus feature)
        const requestedPage = Number.parseInt(req.query.page, 10);
        const requestedLimit = Number.parseInt(req.query.limit, 10);

        const page = Number.isInteger(requestedPage) && requestedPage > 0
            ? requestedPage
            : 1;

        const limit = Number.isInteger(requestedLimit) && requestedLimit > 0
            ? Math.min(requestedLimit, 100)
            : 10;

        const offset = (page - 1) * limit;

        const conditions = [];
        const params = [];

        // Employees can only see their own requests
        if (req.user.role === 'employee') {
            params.push(req.user.id);
            conditions.push(`lr.user_id = $${params.length}`);
        }

        // Optional status filter
        if (status) {
            params.push(status);
            conditions.push(`lr.status = $${params.length}`);
        }

        const whereClause = conditions.length
            ? `WHERE ${conditions.join(' AND ')}`
            : '';

        // Fetch total count
        const countResult = await pool.query(
            `SELECT COUNT(*) AS total
             FROM leave_requests lr
             ${whereClause}`,
            params
        );

        const total = Number(countResult.rows[0].total);

        // Fetch leave records and employee details
        const listParams = [...params, limit, offset];

        const result = await pool.query(
            `SELECT
                lr.id,
                lr.user_id,
                u.name AS employee_name,
                u.email AS employee_email,
                lr.start_date,
                lr.end_date,
                lr.reason,
                lr.status,
                lr.created_at,
                lr.updated_at
             FROM leave_requests lr
             JOIN users u ON lr.user_id = u.id
             ${whereClause}
             ORDER BY lr.created_at DESC, lr.id DESC
             LIMIT $${listParams.length - 1}
             OFFSET $${listParams.length}`,
            listParams
        );

        return res.status(200).json({
            success: true,
            requests: result.rows,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit)
            }
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// 3. APPROVE OR REJECT LEAVE
// PATCH /api/leaves/:id/status
// ==========================================

const updateLeaveStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // Only pending requests can be processed
        const result = await pool.query(
            `UPDATE leave_requests
             SET status = $1,
                 updated_at = NOW()
             WHERE id = $2
               AND status = 'pending'
             RETURNING *`,
            [status, id]
        );

        if (result.rows.length === 0) {
            const existing = await pool.query(
                'SELECT id, status FROM leave_requests WHERE id = $1',
                [id]
            );

            if (existing.rows.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: 'Leave request not found.'
                });
            }

            return res.status(409).json({
                success: false,
                message: `This leave request has already been ${existing.rows[0].status}.`
            });
        }

        const employee = await pool.query(
            'SELECT name, email FROM users WHERE id = $1',
            [result.rows[0].user_id]
        );

        return res.status(200).json({
            success: true,
            message: `Leave request ${status} successfully.`,
            leave: {
                ...result.rows[0],
                employee_name: employee.rows[0].name,
                employee_email: employee.rows[0].email
            }
        });

    } catch (error) {
        next(error);
    }
};


// ==========================================
// 4. LEAVE STATISTICS
// GET /api/leaves/summary
// ==========================================

const getLeaveSummary = async (req, res, next) => {
    try {
        let query;
        let params = [];

        if (req.user.role === 'admin') {
            // Admin sees company-wide statistics
            query = `
                SELECT
                    COUNT(*)::int AS total,
                    COUNT(*) FILTER (
                        WHERE status = 'pending'
                    )::int AS pending,
                    COUNT(*) FILTER (
                        WHERE status = 'approved'
                    )::int AS approved,
                    COUNT(*) FILTER (
                        WHERE status = 'rejected'
                    )::int AS rejected
                FROM leave_requests
            `;
        } else {
            // Employee sees only personal statistics
            query = `
                SELECT
                    COUNT(*)::int AS total,
                    COUNT(*) FILTER (
                        WHERE status = 'pending'
                    )::int AS pending,
                    COUNT(*) FILTER (
                        WHERE status = 'approved'
                    )::int AS approved,
                    COUNT(*) FILTER (
                        WHERE status = 'rejected'
                    )::int AS rejected
                FROM leave_requests
                WHERE user_id = $1
            `;

            params = [req.user.id];
        }

        const result = await pool.query(query, params);

        return res.status(200).json({
            success: true,
            summary: result.rows[0]
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    createLeaveRequest,
    getLeaveRequests,
    updateLeaveStatus,
    getLeaveSummary
};
