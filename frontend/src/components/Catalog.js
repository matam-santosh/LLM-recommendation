import React from 'react';
import '../styles/App.css';

const Catalog = ({ products, onProductClick, browsingHistory }) => {
  if (!products || products.length === 0) {
    return <p>No products available.</p>;
  }

  return (
    <div className="catalog-container">
      <h2>Product Catalog</h2>
      <div className="product-grid">
        {products.map((product) => {
          const viewed = browsingHistory.includes(product.id); // ✅ match by id

          return (
            <div
              key={product.id}
              className={`product-card ${viewed ? "viewed" : ""}`}
              onClick={() => onProductClick(product.id)} // ✅ pass id
            >
              <img
                src={product.image || "https://via.placeholder.com/150"}
                alt={product.name}
                className="product-image"
              />
              <h3>{product.name}</h3>
              <p>Brand: {product.brand}</p>
              <p>Category: {product.category}</p>
              <p>Price: ${product.price}</p>
              {viewed && <span className="viewed-label">Viewed</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Catalog;
