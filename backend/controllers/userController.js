const User = require('../models/User');

const getUsers = async (req, res) => {
  try {
    const currentUser = await User.findById(req.userId);

    if (!currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    const excludeIds = [currentUser._id, ...currentUser.likes];

    const genderFilter =
      currentUser.interestedIn === 'both'
        ? {}
        : { gender: currentUser.interestedIn };

    const hasLocation =
      currentUser.location &&
      currentUser.location.coordinates &&
      currentUser.location.coordinates[0] !== 0 &&
      currentUser.location.coordinates[1] !== 0;

    let users;

    if (hasLocation) {
      users = await User.find({
        _id: { $nin: excludeIds },
        ...genderFilter,
        location: {
          $nearSphere: {
            $geometry: currentUser.location,
            $maxDistance: 100000,
          },
        },
      })
        .select('-likes -matches')
        .limit(20);
    } else {
      users = await User.find({
        _id: { $nin: excludeIds },
        ...genderFilter,
      })
        .select('-likes -matches')
        .limit(20);
    }

    res.json(users.map((u) => u.toPublicJSON()));
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Server error fetching users' });
  }
};

const likeUser = async (req, res) => {
  try {
    const { id: targetUserId } = req.params;

    if (req.userId === targetUserId) {
      return res.status(400).json({ message: 'You cannot like yourself' });
    }

    const [currentUser, targetUser] = await Promise.all([
      User.findById(req.userId),
      User.findById(targetUserId),
    ]);

    if (!currentUser || !targetUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (currentUser.likes.includes(targetUserId)) {
      return res.status(400).json({ message: 'Already liked this user' });
    }

    currentUser.likes.push(targetUserId);

    const isMatch = targetUser.likes.includes(currentUser._id);

    if (isMatch) {
      if (!currentUser.matches.includes(targetUserId)) {
        currentUser.matches.push(targetUserId);
      }

      if (!targetUser.matches.includes(currentUser._id)) {
        targetUser.matches.push(currentUser._id);
      }

      await Promise.all([currentUser.save(), targetUser.save()]);

      return res.json({
        match: true,
        matchedUser: targetUser.toPublicJSON(),
      });
    }

    await currentUser.save();

    res.json({ match: false });
  } catch (error) {
    console.error('Like user error:', error);
    res.status(500).json({ message: 'Server error processing like' });
  }
};

const getMatches = async (req, res) => {
  try {
    const currentUser = await User.findById(req.userId).populate(
      'matches',
      'name age images bio',
    );

    if (!currentUser) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(currentUser.matches);
  } catch (error) {
    console.error('Get matches error:', error);
    res.status(500).json({ message: 'Server error fetching matches' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, age, bio, images } = req.body;

    if (name !== undefined && !name.trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }

    if (age !== undefined && age < 18) {
      return res.status(400).json({ message: 'Must be at least 18 years old' });
    }

    if (bio !== undefined && bio.length < 10) {
      return res.status(400).json({ message: 'Bio must be at least 10 characters' });
    }

    const updateFields = {};

    if (name !== undefined) updateFields.name = name.trim();
    if (age !== undefined) updateFields.age = age;
    if (bio !== undefined) updateFields.bio = bio;
    if (images !== undefined) updateFields.images = images;

    const user = await User.findByIdAndUpdate(req.userId, updateFields, {
      new: true,
      runValidators: true,
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user.toPublicJSON());
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join('. ') });
    }

    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error updating profile' });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user.toPublicJSON());
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error fetching profile' });
  }
};

const updateLocation = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;

    if (latitude === undefined || longitude === undefined) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const lat = Number(latitude);
    const lng = Number(longitude);

    if (Number.isNaN(lat) || Number.isNaN(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
      return res.status(400).json({ message: 'Invalid coordinates' });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { location: { type: 'Point', coordinates: [lng, lat] } },
      { new: true },
    );

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user.toPublicJSON());
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({ message: 'Server error updating location' });
  }
};

module.exports = { getUsers, likeUser, getMatches, updateProfile, getProfile, updateLocation };
