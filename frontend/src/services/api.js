const API_BASE_URL = 'http://localhost:8000/api';

// Fetch all products from the API
export const fetchProducts = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/products`);
    if (!response.ok) throw new Error(`HTTP error ${response.status}`);
    return await response.json();
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
};

// Get recommendations based on user preferences and browsing history
// Always sends valid JSON to backend to avoid 422 errors
export const getRecommendations = async (preferences = {}, browsingHistory = []) => {
  try {
    // console.log(preferences);
    //   console.log(browsingHistory);
    const body = {
      preferences: preferences,        // default empty object
      browsing_history: browsingHistory // default empty array
    };

    console.log(JSON.stringify(body))

    const response = await fetch(`${API_BASE_URL}/recommendations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (!response.ok) throw new Error(`HTTP error ${response.status}`);

    return await response.json();
  } catch (error) {
    console.error('Error getting recommendations:', error);
    throw error;
  }
};
