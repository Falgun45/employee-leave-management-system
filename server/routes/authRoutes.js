
const express = require('express');
const { body, validationResult } = require('express-validator');
const { rateLimit } = require('express-rate-limit');

const { loginUser } = require('../controllers/authController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: {
        success: false,
        message: 'Too many login attempts. Please try again later.'
    }
});

// Login API
router.post(
    '/login',
    loginLimiter,
    [
        body('email')
            .trim()
            .isEmail()
            .withMessage('Please enter a valid email address')
            .normalizeEmail(),

        body('password')
            .isString()
            .withMessage('Password must be a string')
            .notEmpty()
            .withMessage('Password is required')
            .isLength({ min: 8, max: 128 })
            .withMessage('Password must be between 8 and 128 characters')
    ],
    (req, res, next) => {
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
    },
    loginUser
);

// Protected profile API
router.get('/me', authenticateToken, (req, res) => {
    res.status(200).json({
        success: true,
        user: req.user
    });
});

module.exports = router;
