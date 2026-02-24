import React, { useState, useEffect } from 'react';
import { useForces } from '../../hooks/useForces';
import { MdChevronRight, MdExpandMore, MdOutlineGroups } from 'react-icons/md';

export const TreeNode = ({ node, expandedIds, matchIds }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [children, setChildren] = useState([]);
  const { fetchLevel, loading } = useForces();

  const isMatch = matchIds?.has(String(node.id));
  const shouldBeOpen = expandedIds?.has(String(node.id));

  const handleToggle = async (forceOpen = false) => {
    // If already open and not a forced open from search - do nothing
    if (!isOpen || forceOpen) {
      if (children.length === 0) {
        const data = await fetchLevel(node.id);
        setChildren(data);
      }
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  };

  // Effect to handle automatic opening as a result of search
  useEffect(() => {
    if (shouldBeOpen && !isOpen) {
      handleToggle(true); 
    }
  }, [shouldBeOpen, expandedIds]); // Watch for changes in search

  return (
    <div className="tree-node" style={{ marginLeft: '1.5rem', borderLeft: '1px dashed #ccc' }}>
      <div 
        className={`node-content ${isMatch ? 'highlight' : ''}`} 
        onClick={() => handleToggle()}
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          cursor: 'pointer', 
          padding: '4px',
          backgroundColor: isMatch ? '#ffe0e0' : 'transparent', // Stronger highlight
          fontWeight: isMatch ? 'bold' : 'normal',
          border: isMatch ? '2px solid #e53e3e' : 'none',
          boxShadow: isMatch ? '0 0 8px #e53e3e' : 'none'
        }}
      >
        <span className="icon">
          {isOpen ? <MdExpandMore /> : <MdChevronRight />}
        </span>
        <MdOutlineGroups style={{ color: isMatch ? '#e53e3e' : '#4a5568', fontSize: isMatch ? '1.5em' : '1em' }} />
        <span className="node-name">{node.name}</span>
        <small style={{ marginLeft: 'auto', opacity: 0.6 }}>{node.force_type}</small>
        {loading && <span className="spinner-small">...</span>}
      </div>

      {isOpen && (
        <div className="node-children">
          {children.map(child => (
            <TreeNode 
              key={child.id} 
              node={child} 
              expandedIds={expandedIds} 
              matchIds={matchIds} 
            />
          ))}
          {children.length === 0 && !loading && (
            <div style={{ paddingLeft: '2rem', fontSize: '0.8rem', opacity: 0.5 }}>End of branch</div>
          )}
        </div>
      )}
    </div>
  );
};

export default TreeNode;