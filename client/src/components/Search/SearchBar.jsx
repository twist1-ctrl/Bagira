import React, { useState } from 'react';
import { forcesApi } from '../../api/forcesApi';
import { MdSearch } from 'react-icons/md';

export const SearchBar = ({ onSearchResults }) => {
  const [query, setQuery] = useState('');
  const [noResults, setNoResults] = useState(false);
  const [limit, setLimit] = useState(5);
  const [offset, setOffset] = useState(0);
  const [total, setTotal] = useState(0);
  const [results, setResults] = useState([]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    try {
      const data = await forcesApi.search(query, limit, offset);
      setTotal(data && typeof data.total === 'number' ? data.total : 0);
      const resultsArr = Array.isArray(data?.results) ? data.results : [];
      setResults(resultsArr);

      // paths: all paths from root to result
      const pathsArr = Array.isArray(data?.paths) ? data.paths : [];

      if (resultsArr.length === 0) {
        setNoResults(true);
        onSearchResults([], query, pathsArr);
      } else {
        setNoResults(false);
        onSearchResults(resultsArr, query, pathsArr);
      }
    } catch (err) {
      setNoResults(false);
      console.error("Search failed", err);
    }
  };

  return (
    <>
      <form className="search-bar" onSubmit={handleSearch} style={{ marginBottom: '20px' }}>
        <div style={{ display: 'flex', gap: '10px' }}>
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOffset(0); // reset offset on new search
            }}
            placeholder="Search by name or type..."
            style={{ flex: 1, padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e0' }}
          />
          <button type="submit" style={{ padding: '8px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}>
            <MdSearch /> חפש
          </button>
          <select value={limit} onChange={e => { setLimit(Number(e.target.value)); setOffset(0); }} style={{ padding: '8px', borderRadius: '4px', border: '1px solid #cbd5e0' }}>
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={15}>15</option>
          </select>
        </div>
      </form>
      {noResults && (
        <div style={{ color: '#e53e3e', marginTop: '8px', fontWeight: 'bold' }}>
          לא נמצאו תוצאות לחיפוש
        </div>
      )}
      {total > 0 && (
        <div style={{ marginTop: '8px', fontWeight: 'bold' }}>
          סך הכל תוצאות: {total}
        </div>
      )}
      {total > limit && (
        <div style={{ marginTop: '8px', display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button
            disabled={offset === 0}
            onClick={() => {
              setOffset(Math.max(0, offset - limit));
              setTimeout(() => handleSearch({ preventDefault: () => {} }), 0);
            }}
            style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e0', cursor: offset === 0 ? 'not-allowed' : 'pointer' }}
          >
            ← הקודם
          </button>
          <span>
            עמוד {(offset / limit) + 1} מתוך {Math.ceil(total / limit)}
          </span>
          <button
            disabled={offset + limit >= total}
            onClick={() => {
              setOffset(offset + limit);
              setTimeout(() => handleSearch({ preventDefault: () => {} }), 0);
            }}
            style={{ padding: '4px 8px', borderRadius: '4px', border: '1px solid #cbd5e0', cursor: offset + limit >= total ? 'not-allowed' : 'pointer' }}
          >
            הבא →
          </button>
        </div>
      )}
    </>
  );
};

export default SearchBar;