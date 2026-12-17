
const express = require('express');
const { body, param, query, validationResult } = require('express-validator');

const {
    authenticateToken,
    authorizeRoles
} = require('../middleware/authMiddleware');

const {
    createLeaveRequest,
    getLeaveRequests,
    updateLeaveStatus,
    getLeaveSummary
} = require('../controllers/leaveController');

const router = express.Router();

// Common validation handler
const validateRequest = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array().map(error => ({
                field: error.path,
                message: error.msg
            }))
        });
    }

    next();
};

// All leave routes require authentication
router.use(authenticateToken);

// ==========================================
// POST /api/leaves
// Employee submits a leave request
// ==========================================

router.post(
    '/',
    authorizeRoles('employee'),
    [
        body('startDate')
            .isISO8601({ strict: true, strictSeparator: true })
            .withMessage('Please provide a valid start date (YYYY-MM-DD)')
            .bail(),

        body('endDate')
            .isISO8601({ strict: true, strictSeparator: true })
            .withMessage('Please provide a valid end date (YYYY-MM-DD)')
            .bail()
            .custom((endDate, { req }) => {
                if (
                    typeof req.body.startDate === 'string' &&
                    endDate < req.body.startDate
                ) {
                    throw new Error('End date cannot be earlier than start date');
                }

                return true;
            }),

        body('reason')
            .isString()
            .withMessage('Reason must be text')
            .bail()
            .trim()
            .isLength({ min: 5, max: 500 })
            .withMessage('Reason must contain between 5 and 500 characters')
    ],
    validateRequest,
    createLeaveRequest
);


// ==========================================
// GET /api/leaves
// Employees see own requests.
// Admins see all requests.
// ==========================================

router.get(
    '/',
    [
        query('status')
            .optional()
            .isIn(['pending', 'approved', 'rejected'])
            .withMessage('Invalid leave status'),

        query('page')
            .optional()
            .isInt({ min: 1 })
            .withMessage('Page must be a positive integer'),

        query('limit')
            .optional()
            .isInt({ min: 1, max: 100 })
            .withMessage('Limit must be between 1 and 100')
    ],
    validateRequest,
    getLeaveRequests
);


// ==========================================
// GET /api/leaves/summary
// Fetch leave statistics
// ==========================================

router.get('/summary', getLeaveSummary);


// ==========================================
// PATCH /api/leaves/:id/status
// Only Admin can approve/reject
// ==========================================

router.patch(
    '/:id/status',
    authorizeRoles('admin'),
    [
        param('id')
            .isInt({ min: 1 })
            .withMessage('Invalid leave request ID'),

        body('status')
            .isIn(['approved', 'rejected'])
            .withMessage('Status must be approved or rejected')
    ],
    validateRequest,
    updateLeaveStatus
);

module.exports = router;
