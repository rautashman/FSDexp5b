# User Management System - Complete Project Documentation

## 1) Project Overview

This project is a backend application built with Node.js, Express, MongoDB, and Mongoose. It implements a User Management System with:

- schema-based validation
- RESTful CRUD APIs
- filtering, searching, sorting, and pagination
- multiple MongoDB index strategies
- index performance analysis using `explain("executionStats")`

The project is designed as an educational implementation to demonstrate both functionality and database performance concepts.

---

## 2) Tech Stack and Libraries

### 2.1 Node.js

Node.js is the JavaScript runtime used to execute backend code on the server.

Purpose in this project:

- runs the HTTP API server
- executes scripts such as `index-test.js`
- loads environment variables and modules

### 2.2 Express

Express provides a lightweight web framework for defining routes and middleware.

Purpose in this project:

- handles incoming HTTP requests
- parses JSON request bodies (`express.json()`)
- defines endpoints for create, read, update, delete, and query operations

### 2.3 Mongoose

Mongoose is an ODM (Object Data Modeling) library for MongoDB.

Purpose in this project:

- defines schema and validation rules
- creates and enforces indexes through schema definitions
- provides model methods (`create`, `find`, `findByIdAndUpdate`, etc.)
- manages MongoDB connection (`mongoose.connect`)

### 2.4 dotenv

dotenv loads environment variables from a `.env` file into `process.env`.

Purpose in this project:

- keeps credentials and configuration outside source code
- stores Mongo URI, database name, server port, and TTL settings securely

### 2.5 Built-in crypto module

Node's built-in `crypto` module is used in the schema.

Purpose in this project:

- generates default unique `userId` values using `crypto.randomUUID()`

---

## 3) Project Structure

- `package.json`: project metadata, scripts, and dependencies
- `.env`: runtime configuration (not committed in public repos)
- `server.js`: API entry point and route/controller logic
- `models/User.js`: Mongoose schema, validations, and index definitions
- `index-test.js`: sample data seeding and explain-plan performance checks
- `README.md`: setup and endpoint usage summary

---

## 4) Configuration and Environment Variables

The app reads configuration from `.env`:

- `MONGO_URI`: MongoDB Atlas/local connection string
- `DB_NAME`: target database name
- `PORT`: HTTP server port
- `TTL_SECONDS`: TTL expiry duration in seconds for `createdAt` index

Benefits:

- safer secrets management
- environment-specific behavior without code edits

---

## 5) Data Model and Validations

The User schema fields:

1. `name`
- type: String
- required: true
- minimum length: 3
- trimmed before saving

2. `email`
- type: String
- required: true
- unique: true
- converted to lowercase
- validated by regex format

3. `age`
- type: Number
- minimum: 0
- maximum: 120

4. `hobbies`
- type: Array of String
- default: empty array

5. `bio`
- type: String
- default: empty string

6. `userId`
- type: String
- unique: true
- default auto-generation by UUID
- immutable after creation

7. `createdAt`
- type: Date
- default current timestamp
- used by TTL index

Validation behavior:

- missing required fields trigger validation errors
- invalid email format triggers validation errors
- duplicate unique values trigger database duplicate-key errors

---

## 6) Index Strategy Implemented

The schema declares all required indexes:

1. Single-field index
- `{ name: 1 }`
- supports quick lookup by name

2. Compound index
- `{ email: 1, age: 1 }`
- optimizes combined email and age queries
- also supports prefix queries starting with email

3. Multikey index
- `{ hobbies: 1 }`
- optimizes array membership queries (`hobbies: "gaming"`)

4. Text index
- `{ bio: "text" }`
- supports full-text search with `$text`

5. Hashed index
- `{ userId: "hashed" }`
- optimized for equality matches and distribution patterns

6. TTL index
- `{ createdAt: 1 }` with `expireAfterSeconds: TTL_SECONDS`
- automatically expires old documents after configured TTL

Index synchronization:

- server startup calls `User.syncIndexes()` to ensure declared indexes are applied in MongoDB

---

## 7) API Endpoints and Responsibilities

### 7.1 Health endpoint

- `GET /health`
- confirms service is running

### 7.2 CRUD endpoints

1. Create
- `POST /users`
- validates and inserts a user document

2. Read all
- `GET /users`
- supports filters, sorting, and pagination

3. Read by id
- `GET /users/:id`
- validates ObjectId and returns one user

4. Update by id
- `PUT /users/:id`
- validates ObjectId and applies updates with validators

5. Delete by id
- `DELETE /users/:id`
- validates ObjectId and removes the user

### 7.3 Query and filtering endpoints

1. Name search
- `GET /users/search/name?name=alice`
- case-insensitive regex match

2. Email and age filter
- `GET /users/filter?email=alice@example.com&age=24`

3. Hobbies filter
- `GET /users/hobbies?hobby=gaming`

4. Bio text search
- `GET /users/search/text?q=developer`
- uses text index and text relevance sorting

5. Explain index usage (debug)
- `GET /users/explain?type=name|emailAge|hobby|text`
- runs `find(query).explain("executionStats")`
- returns planner and execution metrics for Postman verification

5. Advanced list query through `GET /users`
- supports:
  - `page`, `limit`
  - `sortBy` (name/email/age/createdAt)
  - `sortOrder` (asc/desc)
  - `name`, `email`, `age`
  - `minAge`, `maxAge`
  - `hobby`
  - `text`

---

## 8) Request Processing Flow in server.js

### Startup flow

1. load env via `dotenv`
2. initialize Express app and JSON middleware
3. connect to MongoDB using Mongoose
4. sync indexes (`User.syncIndexes()`)
5. start HTTP listener on configured port

### Per-request flow (typical endpoint)

1. route receives request
2. validate input (params/query/body)
3. build Mongo query if needed
4. execute Mongoose model operation
5. return JSON response
6. if error occurs, catch and return suitable status code and message

### Helper functions used

- `isValidObjectId`: rejects invalid Mongo id format early
- `sanitizePage` and `sanitizeLimit`: protects pagination from invalid values
- `buildUserQuery`: centralizes dynamic filtering logic

---

## 9) Index Testing Workflow in index-test.js

The script demonstrates index behavior and basic performance metrics.

Execution steps:

1. connect to MongoDB (`mongoose.connect`)
2. call `User.syncIndexes()`
3. remove existing sample users (`deleteMany`)
4. insert sample dataset (`insertMany`)
   - includes around 50 sample users for more realistic index scans
5. run multiple test queries, each targeting one index type
6. for each query, execute:
   - `User.collection.find(query).explain("executionStats")`
7. print:
   - keysExamined
   - documentsExamined
   - executionTimeMs
   - nReturned
8. disconnect cleanly

Why this matters:

- verifies that indexes exist and are being used
- provides measurable data for assignment reporting

---

## 10) Error Handling Behavior

The API uses common HTTP statuses:

- `201`: created successfully
- `200`: successful read/update/delete
- `400`: validation error, malformed input, invalid id format
- `404`: user not found
- `500`: unexpected server/database errors

Important distinction:

- schema validation errors (for example missing email) are not the same as duplicate key errors (unique index violation)

---

## 11) End-to-End Execution Summary

From startup to query performance analysis, the complete project lifecycle is:

1. install dependencies
2. configure `.env`
3. start server
4. perform CRUD and query tests through Postman
5. run `npm run index:test`
6. inspect explain statistics to confirm index usage

This flow satisfies all assignment objectives: integration, schema design, CRUD APIs, query features, index implementation, index testing, and API verification.

---

## 12) Commands Reference

Start server:

```bash
npm start
```

Run index analysis script:

```bash
npm run index:test
```

Install dependencies:

```bash
npm install
```

---

## 13) Future Improvements (Optional)

- add centralized error middleware for cleaner controllers
- add route-level validation using request validators
- add authentication and role-based authorization
- add automated tests for endpoints
- protect the debug explain endpoint with auth in production environments
