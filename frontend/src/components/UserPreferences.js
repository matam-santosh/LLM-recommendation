import React from 'react';
import '../styles/App.css';

const UserPreferences = ({ preferences, products, onPreferencesChange }) => {
  // Extract unique categories and brands from product list
  const categories = [...new Set(products.map(p => p.category))];
  const brands = [...new Set(products.map(p => p.brand))];

  // Handle price range change
  const handlePriceChange = (e) => {
    onPreferencesChange({
      ...preferences,
      priceRange: e.target.value,
    });
  };

  // Handle category toggle
  const handleCategoryChange = (category) => {
    const updatedCategories = preferences.categories.includes(category)
      ? preferences.categories.filter(c => c !== category)
      : [...preferences.categories, category];

    onPreferencesChange({
      ...preferences,
      categories: updatedCategories,
    });
  };

  // Handle brand toggle
  const handleBrandChange = (brand) => {
    const updatedBrands = preferences.brands.includes(brand)
      ? preferences.brands.filter(b => b !== brand)
      : [...preferences.brands, brand];

    onPreferencesChange({
      ...preferences,
      brands: updatedBrands,
    });
  };

  return (
    <div className="preferences-container">
      <h3>Your Preferences</h3>

      {/* Price Range */}
      <div className="preference-section">
        <label>Price Range:</label>
        <select value={preferences.priceRange} onChange={handlePriceChange}>
          <option value="all">All</option>
          <option value="low">Low (below $50)</option>
          <option value="medium">Medium ($50 - $200)</option>
          <option value="high">High (above $200)</option>
        </select>
      </div>

      {/* Categories */}
      <div className="preference-section">
        <label>Categories:</label>
        <div className="checkbox-group">
          {categories.map((category, index) => (
            <label key={index}>
              <input
                type="checkbox"
                checked={preferences.categories.includes(category)}
                onChange={() => handleCategoryChange(category)}
              />
              {category}
            </label>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div className="preference-section">
        <label>Brands:</label>
        <div className="checkbox-group">
          {brands.map((brand, index) => (
            <label key={index}>
              <input
                type="checkbox"
                checked={preferences.brands.includes(brand)}
                onChange={() => handleBrandChange(brand)}
              />
              {brand}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

export default UserPreferences;
