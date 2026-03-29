const express = require('express');
const auth = require('../middleware/auth');
const {
  getUsers,
  likeUser,
  getMatches,
  updateProfile,
  getProfile,
  updateLocation,
} = require('../controllers/userController');

const router = express.Router();

router.get('/', auth, getUsers);
router.get('/profile', auth, getProfile);
router.put('/profile', auth, updateProfile);
router.put('/location', auth, updateLocation);
router.post('/like/:id', auth, likeUser);
router.get('/matches', auth, getMatches);

module.exports = router;
