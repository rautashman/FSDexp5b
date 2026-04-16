# User Management System (MongoDB + Node.js)

## Setup

1. Create a .env file in the project root using .env.example.
2. Install dependencies:
   npm install
3. Start the API server:
   npm start

## Environment Variables

- MONGO_URI: MongoDB connection string
- DB_NAME: Database name (default: user_management)
- PORT: Server port (default: 3000)
- TTL_SECONDS: TTL expiration for createdAt index (default: 3600)

## API Endpoints

### CRUD

- POST /users
- GET /users
- GET /users/:id
- PUT /users/:id
- DELETE /users/:id

### Querying and Filtering

- GET /users/search/name?name=alice
- GET /users/filter?email=alice@example.com&age=24
- GET /users/hobbies?hobby=gaming
- GET /users/search/text?q=developer
- GET /users/explain?type=name|emailAge|hobby|text

### Sorting and Pagination through GET /users

Query params:
- page (default 1)
- limit (default 10)
- sortBy (name, email, age, createdAt)
- sortOrder (asc or desc)
- name (case-insensitive contains)
- email
- age
- minAge
- maxAge
- hobby
- text (full-text search over bio)

Example:
GET /users?page=1&limit=5&sortBy=name&sortOrder=asc&minAge=20&maxAge=30

## Required Indexes Implemented

- Single field index on name
- Compound index on email and age
- Multikey index on hobbies
- Text index on bio
- Hashed index on userId
- TTL index on createdAt

## Index Performance Testing

Run:

npm run index:test

The script inserts around 50 sample users and prints explain(executionStats) metrics:
- keysExamined
- documentsExamined
- executionTimeMs

## Postman Index Explain Checks

Use these requests to validate index usage directly from API responses:

- GET /users/explain?type=name
- GET /users/explain?type=emailAge
- GET /users/explain?type=hobby
- GET /users/explain?type=text

Returned fields include:
- queryPlanner.winningPlan
- executionStats.totalKeysExamined
- executionStats.totalDocsExamined
- executionStats.executionTimeMillis
- executionStats.nReturned

Tip: In winningPlan, look for IXSCAN to confirm index usage.
