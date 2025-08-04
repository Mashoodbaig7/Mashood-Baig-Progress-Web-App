const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { MongoClient } = require('mongodb');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB connection
let db;
const connectDB = async () => {
  try {
    const client = new MongoClient(process.env.MONGODB_URI || 'mongodb://localhost:27017/pwa-youtube');
    await client.connect();
    console.log('Connected to MongoDB');
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
};

// JWT secret
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'PWA YouTube API is running' });
});

// User registration
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { username, email, password } = req.body;

    // Validation
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long' });
    }

    // Check if user already exists
    const existingUser = await db.collection('users').findOne({
      $or: [{ email }, { username }]
    });

    if (existingUser) {
      return res.status(400).json({
        error: existingUser.email === email ? 'Email already registered' : 'Username already taken'
      });
    }

    // Hash password
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Create user
    const user = {
      username,
      email,
      password: hashedPassword,
      createdAt: new Date(),
      profile: {
        watchHistory: [],
        favorites: [],
        settings: {
          theme: 'light',
          notifications: true
        }
      }
    };

    const result = await db.collection('users').insertOne(user);

    // Generate JWT token
    const token = jwt.sign(
      {
        id: result.insertedId,
        username,
        email
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User created successfully',
      token,
      user: {
        id: result.insertedId,
        username,
        email,
        profile: user.profile
      }
    });

  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// User login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const user = await db.collection('users').findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user._id,
        username: user.username,
        email: user.email
      },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        profile: user.profile
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user profile
app.get('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    const user = await db.collection('users').findOne(
      { _id: req.user.id },
      { projection: { password: 0 } }
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        profile: user.profile,
        createdAt: user.createdAt
      }
    });

  } catch (error) {
    console.error('Profile error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Update user profile
app.put('/api/auth/profile', authenticateToken, async (req, res) => {
  try {
    const { username, profile } = req.body;

    const updateData = {};
    if (username) updateData.username = username;
    if (profile) updateData.profile = { ...profile };

    const result = await db.collection('users').updateOne(
      { _id: req.user.id },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ message: 'Profile updated successfully' });

  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add to watch history
app.post('/api/videos/watch-history', authenticateToken, async (req, res) => {
  try {
    const { videoId, title, author, thumbnail, watchedAt } = req.body;

    const historyEntry = {
      videoId,
      title,
      author,
      thumbnail,
      watchedAt: watchedAt || new Date()
    };

    // Add to user's watch history (keep last 100 entries)
    await db.collection('users').updateOne(
      { _id: req.user.id },
      {
        $push: {
          'profile.watchHistory': {
            $each: [historyEntry],
            $position: 0,
            $slice: 100
          }
        }
      }
    );

    res.json({ message: 'Added to watch history' });

  } catch (error) {
    console.error('Watch history error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get watch history
app.get('/api/videos/watch-history', authenticateToken, async (req, res) => {
  try {
    const user = await db.collection('users').findOne(
      { _id: req.user.id },
      { projection: { 'profile.watchHistory': 1 } }
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      watchHistory: user.profile?.watchHistory || []
    });

  } catch (error) {
    console.error('Get watch history error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Add to favorites
app.post('/api/videos/favorites', authenticateToken, async (req, res) => {
  try {
    const { videoId, title, author, thumbnail } = req.body;

    const favoriteEntry = {
      videoId,
      title,
      author,
      thumbnail,
      addedAt: new Date()
    };

    // Check if already in favorites
    const user = await db.collection('users').findOne({
      _id: req.user.id,
      'profile.favorites.videoId': videoId
    });

    if (user) {
      return res.status(400).json({ error: 'Video already in favorites' });
    }

    // Add to favorites
    await db.collection('users').updateOne(
      { _id: req.user.id },
      { $push: { 'profile.favorites': favoriteEntry } }
    );

    res.json({ message: 'Added to favorites' });

  } catch (error) {
    console.error('Add favorites error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get favorites
app.get('/api/videos/favorites', authenticateToken, async (req, res) => {
  try {
    const user = await db.collection('users').findOne(
      { _id: req.user.id },
      { projection: { 'profile.favorites': 1 } }
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      favorites: user.profile?.favorites || []
    });

  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Remove from favorites
app.delete('/api/videos/favorites/:videoId', authenticateToken, async (req, res) => {
  try {
    const { videoId } = req.params;

    await db.collection('users').updateOne(
      { _id: req.user.id },
      { $pull: { 'profile.favorites': { videoId } } }
    );

    res.json({ message: 'Removed from favorites' });

  } catch (error) {
    console.error('Remove favorites error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
const startServer = async () => {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Health check: http://localhost:${PORT}/api/health`);
  });
};

startServer().catch(console.error);
