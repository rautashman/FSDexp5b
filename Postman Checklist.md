**Postman Checklist**

Use base URL:
http://localhost:3000

**1. Health Check**
- Method: GET
- URL: http://localhost:3000/health
- Body: none
- Expected: { "status": "ok" }

**2. Create User 1**
- Method: POST
- URL: http://localhost:3000/users
- Headers: Content-Type = application/json
- Body:
```json
{
  "name": "Alice Johnson",
  "email": "alice@example.com",
  "age": 24,
  "hobbies": ["reading", "gaming"],
  "bio": "Backend developer who loves distributed systems",
  "userId": "USR-1001"
}
```
- Expected: 201 Created, returned user document

**3. Create User 2**
- Method: POST
- URL: http://localhost:3000/users
- Headers: Content-Type = application/json
- Body:
```json
{
  "name": "Bob Martin",
  "email": "bob@example.com",
  "age": 30,
  "hobbies": ["gaming", "music"],
  "bio": "UI engineer and design systems enthusiast",
  "userId": "USR-1002"
}
```
- Expected: 201 Created

**4. Create User 3**
- Method: POST
- URL: http://localhost:3000/users
- Headers: Content-Type = application/json
- Body:
```json
{
  "name": "Cara Singh",
  "email": "cara@example.com",
  "age": 30,
  "hobbies": ["travel", "reading"],
  "bio": "Data engineer and cloud automation expert",
  "userId": "USR-1003"
}
```
- Expected: 201 Created

**5. Get All Users**
- Method: GET
- URL: http://localhost:3000/users
- Body: none
- Expected: 200 OK, paginated response with data array

**6. Search Users by Name**
- Method: GET
- URL: http://localhost:3000/users/search/name?name=alice
- Body: none
- Expected: matching users with name containing alice

**7. Filter by Email and Age**
- Method: GET
- URL: http://localhost:3000/users/filter?email=alice@example.com&age=24
- Body: none
- Expected: matching user list

**8. Find Users by Hobby**
- Method: GET
- URL: http://localhost:3000/users/hobbies?hobby=gaming
- Body: none
- Expected: users whose hobbies include gaming

**9. Text Search on Bio**
- Method: GET
- URL: http://localhost:3000/users/search/text?q=developer
- Body: none
- Expected: users matched by text search on bio

**10. Get Users with Sorting and Pagination**
- Method: GET
- URL: http://localhost:3000/users?page=1&limit=2&sortBy=name&sortOrder=asc
- Body: none
- Expected: first 2 users sorted by name ascending

**11. Get Users with Age Range**
- Method: GET
- URL: http://localhost:3000/users?page=1&limit=5&minAge=20&maxAge=30&sortBy=age&sortOrder=desc
- Body: none
- Expected: users filtered by age range and sorted by age descending

**12. Get User by ID**
- Method: GET
- URL: http://localhost:3000/users/<mongo_id>
- Body: none
- Expected: one user document
- Note: replace <mongo_id> with the _id returned from POST or GET all

**13. Update User by ID**
- Method: PUT
- URL: http://localhost:3000/users/<mongo_id>
- Headers: Content-Type = application/json
- Body:
```json
{
  "age": 25,
  "bio": "Updated bio for testing"
}
```
- Expected: updated user document

**14. Delete User by ID**
- Method: DELETE
- URL: http://localhost:3000/users/<mongo_id>
- Body: none
- Expected: deletion confirmation message

**15. Verify Update**
- Method: GET
- URL: http://localhost:3000/users/<mongo_id>
- Body: none
- Expected: updated data if not deleted

**16. Verify Delete**
- Method: GET
- URL: http://localhost:3000/users/<mongo_id>
- Body: none
- Expected: 404 User not found after delete

**17. Test Validation Error**
- Method: POST
- URL: http://localhost:3000/users
- Headers: Content-Type = application/json
- Body:
```json
{
  "name": "Al",
  "email": "invalid-email",
  "age": 200,
  "hobbies": ["reading"],
  "bio": "Invalid sample",
  "userId": "USR-INVALID"
}
```
- Expected: 400 validation error

**18. Test Duplicate Email**
- Method: POST
- URL: http://localhost:3000/users
- Headers: Content-Type = application/json
- Body:
```json
{
  "name": "Another User",
  "email": "alice@example.com",
  "age": 22,
  "hobbies": ["music"],
  "bio": "Duplicate email test",
  "userId": "USR-2001"
}
```
- Expected: 400 duplicate key error

**19. Check Index Script Separately**
- Run in terminal:
```bash
npm run index:test
```
- Expected output:
  - keysExamined
  - documentsExamined
  - executionTimeMs
  - nReturned
