### Security & Rate Limiting

- The API is protected with rate limiting (using express-rate-limit).
- Each IP is limited to 200 requests per minute on all /api/ endpoints.
- If the limit is exceeded, a clear error message is returned.
# Military ORBAT System

A full-stack web application for browsing and searching a large hierarchical structure of military forces (ORBAT), with efficient incremental loading, advanced search, and pagination.

## Server Setup (Backend)

1. **Requirements:**
	- Node.js (v16+ recommended)
	- PostgreSQL
	- pgAdmin (optional, for DB management)

2. **Database:**
	- Restore the provided PostgreSQL backup file containing the `forces` table.
	- Configure your `.env` file in the `server/` directory with your DB connection details (DB_NAME, DB_USER, DB_PASSWORD, etc).

3. **Install dependencies:**
	```bash
	cd server
	npm install
	```

4. **Run the server:**
	```bash
	node server.js
	```
	The server will start on port 3001 by default.

## Client Setup (Frontend)

1. **Requirements:**
	- Node.js (v16+ recommended)
	- npm

2. **Install dependencies:**
	```bash
	cd client
	npm install
	```

3. **Configure API URL:**
	- Optionally, set `VITE_API_URL` in `client/.env` if your server runs on a different host/port.

4. **Run the client:**
	```bash
	npm run dev
	```
	The app will be available at `http://localhost:5173` (or as shown in the terminal).

## Usage
- The main page displays the force tree with incremental loading (nodes load only when expanded).
- Use the search bar to find forces by `name` or `force_type`.
- Search results open the full path in the tree and highlight the matching nodes.
- Pagination controls allow you to browse large result sets efficiently.

## Implementation Notes

### Efficient Tree Loading
- The tree is loaded incrementally: only direct children of a node are fetched when needed.
- Caching is used on the client to avoid redundant server requests for already loaded nodes.

### Search & Pagination
- The backend search API performs text search on `name` and `force_type` fields.
- Pagination is applied only to the actual matching nodes (not their ancestors).
- The API also returns all ancestor nodes needed to display the full path in the tree.
- The client highlights only the true search results, not their parents.

### Performance
- All queries are optimized for large datasets (using SQL LIMIT/OFFSET and proper indexes).
- The UI loads only what is needed, minimizing memory and network usage.
