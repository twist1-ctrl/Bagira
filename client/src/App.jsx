import React, { useEffect, useState } from 'react';
import { useForces } from './hooks/useForces';
import {TreeNode} from './components/Tree/TreeNode';
import {SearchBar} from './components/Search/SearchBar';
import './App.css';

function App() {
  const [rootNodes, setRootNodes] = useState([]);
  const { fetchLevel, loading, error } = useForces();

  useEffect(() => {
    const loadRoots = async () => {
      const data = await fetchLevel(null);
      setRootNodes(data);
    };
    loadRoots();
  }, [fetchLevel]);

  const [expandedIds, setExpandedIds] = useState(new Set());



const [matchIds, setMatchIds] = useState(new Set()); // For storing only the exact search results


const handleSearchResults = (resultsSet, searchTerm, pathsArr = []) => {
  // 1. Check if the array is empty
  if (!resultsSet || resultsSet.length === 0) {
    setExpandedIds(new Set());
    setMatchIds(new Set());
    return;
  }

  // 2. Extract all IDs from the path_string of all paths
  const pathIds = new Set();
  pathsArr.forEach(node => {
    if (node.path_string) {
      node.path_string.split(',').forEach(id => {
        if (id) pathIds.add(id);
      });
    }
    pathIds.add(String(node.id));
  });
  setExpandedIds(pathIds);

  // 3. Extract the IDs of the exact results for highlighting (only from the main results)
  const matches = new Set(
    resultsSet
      .filter(node => 
        node.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        node.force_type?.toLowerCase().includes(searchTerm.toLowerCase())
      )
      .map(node => String(node.id))
  );
  setMatchIds(matches);
};


  return (
    <div className="app-container">
      <header>
        <h1>Military ORBAT System</h1>
        <p>Interactive Hierarchical Force Tree</p>
      </header>

      <SearchBar onSearchResults={handleSearchResults} />
      
      <main className="tree-wrapper">
        {error && <div className="error-message">Error: {error}</div>}
        
        {loading && rootNodes.length === 0 ? (
          <div className="loader">Initializing Tree...</div>
        ) : (
          <div className="tree-root">
            {rootNodes.map((node) => (
              <TreeNode key={node.id} node={node} expandedIds={expandedIds} matchIds={matchIds} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;