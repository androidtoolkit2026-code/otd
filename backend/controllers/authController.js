const jwt = require('jsonwebtoken');
const User = require('../models/User');

const register = async (req, res) => {
  try {
    const { username, password, name, age, gender, interestedIn, bio, images } = req.body;

    if (!username || !password || !name || !age || !gender || !interestedIn) {
      return res.status(400).json({ message: 'All required fields must be provided' });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    if (age < 18) {
      return res.status(400).json({ message: 'Must be at least 18 years old' });
    }

    if (bio && bio.length < 10) {
      return res.status(400).json({ message: 'Bio must be at least 10 characters' });
    }

    const existingUser = await User.findOne({ username: username.toLowerCase() });

    if (existingUser) {
      return res.status(409).json({ message: 'Username already taken' });
    }

    const user = await User.create({
      username: username.toLowerCase(),
      password,
      name,
      age,
      gender,
      interestedIn,
      bio: bio || '',
      images: images || [],
    });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'otd_dev_secret_change_me', {
      expiresIn: '7d',
    });

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: user.toPublicJSON(),
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join('. ') });
    }

    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error during registration' });
  }
};

const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const user = await User.findOne({ username: username.toLowerCase() }).select('+password');

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET || 'otd_dev_secret_change_me', {
      expiresIn: '7d',
    });

    res.json({
      token,
      user: user.toPublicJSON(),
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
};

module.exports = { register, login };
