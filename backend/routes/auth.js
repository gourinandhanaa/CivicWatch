const express = require('express');
const router = express.Router();

const {
  registerUser,
  loginUser,
  logoutUser,
  forgotPassword,
  resetPassword,
  getUserProfile,
  changePassword,
  updateProfile,
  verifyEmail,
  resendVerification
} = require('../controllers/authController');

const {
  isAuthenticatedUser,
  isVerifiedUser
} = require('../middlewares/authenticate');

const upload = require('../middlewares/upload'); // for avatar uploads

// =========================
// 🔐 AUTH ROUTES
// =========================
router.post('/register', registerUser);
router.post('/login', loginUser);
router.route('/logout').get(logoutUser).post(logoutUser);
router.post('/resend-verification', resendVerification);

router.post('/password/forgot', forgotPassword);
router.post('/password/reset/:token', resetPassword);

// Email verification (no change)
router.get('/verify-email', verifyEmail);

// =========================
// 👤 USER ROUTES
// Requires login and email verification
// =========================
router.get('/myprofile', isAuthenticatedUser, isVerifiedUser, getUserProfile);
router.put('/password/change', isAuthenticatedUser, isVerifiedUser, changePassword);

// Update profile (with optional avatar upload)
router.put(
  '/update-profile',
  isAuthenticatedUser,
  isVerifiedUser,
  upload.single('avatar'),
  updateProfile
);

module.exports = router;
