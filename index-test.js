require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const dbName = process.env.DB_NAME || 'user_management';

function summarizeExplain(explainResult) {
  const stats = explainResult.executionStats || {};
  return {
    keysExamined: stats.totalKeysExamined,
    documentsExamined: stats.totalDocsExamined,
    executionTimeMs: stats.executionTimeMillis,
    nReturned: stats.nReturned
  };
}

async function runExplainTest(title, query) {
  const explainResult = await User.collection.find(query).explain('executionStats');
  console.log(`\n${title}`);
  console.table(summarizeExplain(explainResult));
}

async function seedData() {
  await User.deleteMany({});

  const baseUsers = [
    {
      name: 'Alice Johnson',
      email: 'alice@example.com',
      age: 24,
      hobbies: ['reading', 'gaming'],
      bio: 'Backend developer who loves distributed systems',
      userId: 'USR-1001',
      createdAt: new Date()
    },
    {
      name: 'Bob Martin',
      email: 'bob@example.com',
      age: 30,
      hobbies: ['gaming', 'music'],
      bio: 'UI engineer and design systems enthusiast',
      userId: 'USR-1002',
      createdAt: new Date()
    },
    {
      name: 'Cara Singh',
      email: 'cara@example.com',
      age: 30,
      hobbies: ['travel', 'reading'],
      bio: 'Data engineer and cloud automation expert',
      userId: 'USR-1003',
      createdAt: new Date()
    },
    {
      name: 'Temp User',
      email: 'temp@example.com',
      age: 28,
      hobbies: ['testing'],
      bio: 'Temporary account for ttl index validation',
      userId: 'USR-TTL-001',
      createdAt: new Date()
    }
  ];

  const hobbySets = [
    ['reading', 'gaming'],
    ['music', 'travel'],
    ['sports', 'coding'],
    ['photography', 'cooking'],
    ['gaming', 'fitness']
  ];

  const generatedUsers = Array.from({ length: 46 }, (_, index) => {
    const id = index + 1;
    const padded = String(id).padStart(2, '0');
    return {
      name: `Sample User ${padded}`,
      email: `sample${padded}@example.com`,
      age: 20 + (id % 31),
      hobbies: hobbySets[index % hobbySets.length],
      bio: `Sample profile ${padded} for index testing with developer and engineer keywords`,
      userId: `USR-${2000 + id}`,
      createdAt: new Date(Date.now() - id * 60 * 1000)
    };
  });

  await User.insertMany([...baseUsers, ...generatedUsers]);
}

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI, { dbName });
    await User.syncIndexes();

    console.log('Connected to MongoDB and indexes synced.');

    await seedData();
    console.log('Sample data inserted.');

    await runExplainTest('Single Field Index on name', { name: 'Alice Johnson' });
    await runExplainTest('Compound Index on email + age', {
      email: 'cara@example.com',
      age: 30
    });
    await runExplainTest('Multikey Index on hobbies', { hobbies: 'gaming' });
    await runExplainTest('Text Index on bio', { $text: { $search: 'developer' } });
    await runExplainTest('Hashed Index on userId', { userId: 'USR-1002' });
    await runExplainTest('TTL Index field query on createdAt', {
      createdAt: { $lte: new Date() }
    });

    console.log('\nTTL behavior note: documents expire automatically after TTL_SECONDS.');
  } catch (error) {
    console.error('Index test failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

main();
