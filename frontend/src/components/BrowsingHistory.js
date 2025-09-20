import React from 'react';
import '../styles/App.css';

const BrowsingHistory = ({ history, onClearHistory }) => {
  return (
    <div className="history-container">
      <h3>Your Browsing History</h3>

      {history.length > 0 ? (
        <div>
          <ul className="history-list">
            {history.map((product, index) => (
              <li key={index} className="history-item">
                <span>{product.name}</span>
                <small> ({product.category}, ${product.price})</small>
              </li>
            ))}
          </ul>
          <button className="clear-btn" onClick={onClearHistory}>
            🗑 Clear History
          </button>
        </div>
      ) : (
        <p className="empty-text">No browsing history yet. Click a product to add it here!</p>
      )}
    </div>
  );
};

export default BrowsingHistory;
