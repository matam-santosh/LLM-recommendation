import React, { useState, useEffect } from 'react';
import './styles/App.css';
import Catalog from './components/Catalog';
import UserPreferences from './components/UserPreferences';
import Recommendations from './components/Recommendations';
import BrowsingHistory from './components/BrowsingHistory';
import { fetchProducts, getRecommendations } from './services/api';

function App() {
  const [products, setProducts] = useState([]);
  const [userPreferences, setUserPreferences] = useState({
    priceRange: 'all',
    categories: [],
    brands: []
  });
  const [browsingHistory, setBrowsingHistory] = useState([]);  // will store product objects now
  const [recommendations, setRecommendations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch products on mount
  useEffect(() => {
    const loadProducts = async () => {
      try {
        const data = await fetchProducts();
        setProducts(data);
      } catch (err) {
        console.error('Error fetching products:', err);
        setError('Failed to load product catalog. Please try again later.');
      }
    };
    loadProducts();
  }, []);

  // 🔹 When user clicks a product in the catalog
  const handleProductClick = (productId) => {
    const product = products.find((p) => p.id === productId);
    if (product && !browsingHistory.some((item) => item.id === productId)) {
      setBrowsingHistory([...browsingHistory, product]); // store full product object
    }
  };

  const handlePreferencesChange = (newPreferences) => {
    setUserPreferences((prev) => ({
      ...prev,
      ...newPreferences
    }));
  };

  const handleGetRecommendations = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // 🔹 Send only product IDs from browsing history to backend
      const historyIds = browsingHistory.map((p) => p.id);
      const data = await getRecommendations(userPreferences, historyIds);
      console.log(data)
      setRecommendations(data.recommendations || []);
    } catch (err) {
      console.error('Error getting recommendations:', err);
      setError('Failed to get recommendations. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    setBrowsingHistory([]);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>AI-Powered Product Recommendation Engine</h1>
      </header>

      <main className="app-content">
        <div className="user-section">
          <UserPreferences 
            preferences={userPreferences}
            products={products}
            onPreferencesChange={handlePreferencesChange}
          />

          <BrowsingHistory 
            history={browsingHistory}   // now contains product objects
            onClearHistory={handleClearHistory}
          />

          <button 
            className="get-recommendations-btn"
            onClick={handleGetRecommendations}
            disabled={isLoading || products.length === 0}
          >
            {isLoading ? 'Getting Recommendations...' : 'Get Personalized Recommendations'}
          </button>
        </div>

        <div className="catalog-section">
          <h2>Product Catalog</h2>
          <Catalog 
            products={products}
            onProductClick={handleProductClick}
            browsingHistory={browsingHistory.map((p) => p.id)}  // still pass IDs if needed
          />
        </div>

        <div className="recommendations-section">
          <h2>Your Recommendations</h2>
          <Recommendations 
            recommendations={recommendations}
            isLoading={isLoading}
            error={error}
          />
        </div>
      </main>
    </div>
  );
}

export default App;
