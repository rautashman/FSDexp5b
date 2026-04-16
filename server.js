require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const User = require('./models/User');

const app = express();
const port = Number(process.env.PORT || 3000);
const dbName = process.env.DB_NAME || 'user_management';

app.use(express.json());

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

function sanitizeLimit(value, fallback = 10, max = 100) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.min(n, max);
}

function sanitizePage(value, fallback = 1) {
  const n = Number(value);
  if (!Number.isFinite(n) || n <= 0) return fallback;
  return Math.floor(n);
}

function buildUserQuery(queryString) {
  const query = {};

  if (queryString.name) {
    query.name = { $regex: queryString.name, $options: 'i' };
  }

  if (queryString.email) {
    query.email = queryString.email;
  }

  if (queryString.age !== undefined) {
    const age = Number(queryString.age);
    if (Number.isFinite(age)) query.age = age;
  }

  const minAge = Number(queryString.minAge);
  const maxAge = Number(queryString.maxAge);
  if (Number.isFinite(minAge) || Number.isFinite(maxAge)) {
    query.age = {
      ...(Number.isFinite(minAge) ? { $gte: minAge } : {}),
      ...(Number.isFinite(maxAge) ? { $lte: maxAge } : {})
    };
  }

  if (queryString.hobby) {
    query.hobbies = queryString.hobby;
  }

  if (queryString.text) {
    query.$text = { $search: queryString.text };
  }

  return query;
}

function buildExplainQuery(type, queryString) {
  switch (type) {
    case 'name':
      return { name: queryString.name || 'Alice Johnson' };
    case 'emailAge': {
      const age = Number(queryString.age);
      return {
        email: queryString.email || 'cara@example.com',
        age: Number.isFinite(age) ? age : 30
      };
    }
    case 'hobby':
      return { hobbies: queryString.hobby || 'gaming' };
    case 'text':
      return { $text: { $search: queryString.text || 'developer' } };
    default:
      return null;
  }
}

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Create user
app.post('/users', async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Retrieve all users with filtering, sorting, and pagination
app.get('/users', async (req, res) => {
  try {
    const query = buildUserQuery(req.query);
    const page = sanitizePage(req.query.page, 1);
    const limit = sanitizeLimit(req.query.limit, 10, 100);

    const allowedSort = new Set(['name', 'email', 'age', 'createdAt']);
    const sortBy = allowedSort.has(req.query.sortBy) ? req.query.sortBy : 'createdAt';
    const sortOrder = req.query.sortOrder === 'asc' ? 1 : -1;

    const [data, total] = await Promise.all([
      User.find(query)
        .sort({ [sortBy]: sortOrder })
        .skip((page - 1) * limit)
        .limit(limit),
      User.countDocuments(query)
    ]);

    res.json({
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      data
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Search users by name
app.get('/users/search/name', async (req, res) => {
  try {
    const name = req.query.name || '';
    const users = await User.find({ name: { $regex: name, $options: 'i' } });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Filter users by email and age
app.get('/users/filter', async (req, res) => {
  try {
    const query = {};
    if (req.query.email) query.email = req.query.email;
    if (req.query.age !== undefined && req.query.age !== '') {
      const age = Number(req.query.age);
      if (!Number.isFinite(age)) {
        return res.status(400).json({ error: 'age must be a number' });
      }
      query.age = age;
    }

    const users = await User.find(query);
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Find users by hobby
app.get('/users/hobbies', async (req, res) => {
  try {
    const hobby = req.query.hobby;
    if (!hobby) {
      return res.status(400).json({ error: 'hobby query param is required' });
    }

    const users = await User.find({ hobbies: hobby });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Text search on bio
app.get('/users/search/text', async (req, res) => {
  try {
    const text = req.query.q || '';
    if (!text.trim()) {
      return res.status(400).json({ error: 'q query param is required' });
    }

    const users = await User.find({ $text: { $search: text } }, { score: { $meta: 'textScore' } })
      .sort({ score: { $meta: 'textScore' } });

    res.json(users);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Explain query execution to verify index usage in Postman.
app.get('/users/explain', async (req, res) => {
  try {
    const type = (req.query.type || 'name').trim();
    const query = buildExplainQuery(type, req.query);

    if (!query) {
      return res.status(400).json({
        error: 'invalid type. Use one of: name, emailAge, hobby, text'
      });
    }

    const explain = await User.collection.find(query).explain('executionStats');
    const stats = explain.executionStats || {};

    res.json({
      type,
      query,
      queryPlanner: {
        winningPlan: explain.queryPlanner?.winningPlan || null
      },
      executionStats: {
        totalKeysExamined: stats.totalKeysExamined,
        totalDocsExamined: stats.totalDocsExamined,
        executionTimeMillis: stats.executionTimeMillis,
        nReturned: stats.nReturned
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Retrieve user by MongoDB document ID
app.get('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'invalid user id' });
    }

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ error: 'user not found' });

    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update user by ID
app.put('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'invalid user id' });
    }

    const updated = await User.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    if (!updated) return res.status(404).json({ error: 'user not found' });

    res.json(updated);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Delete user by ID
app.delete('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (!isValidObjectId(id)) {
      return res.status(400).json({ error: 'invalid user id' });
    }

    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ error: 'user not found' });

    res.json({ message: 'user deleted successfully', user: deleted });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

async function start() {
  try {
    await mongoose.connect(process.env.MONGO_URI, { dbName });

    // Sync declared indexes with MongoDB before serving requests.
    await User.syncIndexes();

    app.listen(port, () => {
      console.log(`Server running on port ${port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

start();
