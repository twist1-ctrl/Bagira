const result = require('dotenv').config();


const rateLimit = require('express-rate-limit');
const express = require('express');

const cors = require('cors');
const pool = require('./db');

const app = express();

// Apply rate limiting to all API endpoints
const apiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 200, // limit each IP to 200 requests per windowMs
  message: { error: 'Too many requests, please try again later.' }
});
app.use('/api/', apiLimiter);
app.use(cors());
app.use(express.json());

console.log('DB Name:', process.env.DB_NAME);
/**
 * Requirement #1: Fetch tree level (Incremental Loading)
 * Returns direct children of a given parent node.
 */
app.get('/api/forces', async (req, res) => {
  try {
    const { parentId } = req.query;
    
    // Handle root nodes where parent_id is NULL
    const query = (parentId === 'null' || !parentId)
      ? 'SELECT * FROM forces WHERE parent_id IS NULL AND is_deleted = false'
      : 'SELECT * FROM forces WHERE parent_id = $1 AND is_deleted = false';
    
    const values = (parentId === 'null' || !parentId) ? [] : [parentId];
    
    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server Error' });
  }
});

/**
 * Requirement #3: Text-based search with full path
 * Uses a Recursive Common Table Expression (CTE) to find nodes and their ancestry.
 */
app.get('/api/search', async (req, res) => {
  try {
    const { q, limit = 5, offset = 0 } = req.query;
    if (!q) return res.json({ results: [], total: 0, paths: [] });

    // 1. מצא את כל ה-IDs של matching nodes (בלי pagination)
    const allMatchQuery = `SELECT id FROM forces WHERE (name ILIKE $1 OR force_type ILIKE $1) AND is_deleted = false ORDER BY id`;
    const allMatchResult = await pool.query(allMatchQuery, [`%${q}%`]);
    const allMatchIds = allMatchResult.rows.map(r => r.id);
    const total = allMatchIds.length;

    // 2. בצע pagination על ה-IDs
    const pagedIds = allMatchIds.slice(Number(offset), Number(offset) + Number(limit));
    if (pagedIds.length === 0) {
      return res.json({ results: [], total, paths: [] });
    }

    // 3. הבא את המידע המלא של ה-results
    const mainQuery = `SELECT * FROM forces WHERE id = ANY($1::int[])`;
    const mainResult = await pool.query(mainQuery, [pagedIds]);
    // שמור על סדר התוצאות לפי סדר ה-ids
    const mainNodes = pagedIds.map(id => mainResult.rows.find(r => r.id === id));

    // 4. קבל את כל הנתיבים (paths) עבור כל תוצאה ראשית
    const pathsQuery = `
      WITH RECURSIVE path_builder AS (
        SELECT id, parent_id, name, force_type, CAST(id AS TEXT) as path_string
        FROM forces
        WHERE id = ANY($1::int[])

        UNION ALL

        SELECT f.id, f.parent_id, f.name, f.force_type,
               f.id || ',' || pb.path_string
        FROM forces f
        INNER JOIN path_builder pb ON f.id = pb.parent_id
        WHERE f.is_deleted = false
      )
      SELECT * FROM path_builder;
    `;
    const pathsResult = await pool.query(pathsQuery, [pagedIds]);
    const paths = pathsResult.rows;

    res.json({ results: mainNodes, total, paths });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Server Error' });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));