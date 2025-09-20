import React from 'react';

const Recommendations = ({ recommendations, isLoading }) => {
  console.log("Recommendations passed to component:", recommendations);

  return (
    <div className="recommendations-container p-4">
      {isLoading ? (
        <p className="text-gray-500">Loading recommendations...</p>
      ) : recommendations && recommendations.length > 0 ? (
        <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommendations.map((rec, index) => (
            <li 
              key={index} 
              className="bg-white shadow-md rounded-2xl p-4 hover:shadow-lg transition"
            >
              <h3 className="text-xl font-semibold mb-2">{rec.product.name}</h3>
              <p className="text-gray-700 mb-2">{rec.product.description}</p>

              <p className="text-sm text-gray-500">
                Category: {rec.product.category} → {rec.product.subcategory}
              </p>
              <p className="text-sm text-gray-500">Brand: {rec.product.brand}</p>
              <p className="text-sm text-gray-500">Price: ${rec.product.price}</p>
              <p className="text-sm text-gray-500">⭐ {rec.product.rating}</p>

              <ul className="list-disc list-inside mt-2 text-sm text-gray-600">
                {rec.product.features.map((feature, i) => (
                  <li key={i}>{feature}</li>
                ))}
              </ul>

              <p className="mt-3 text-gray-800 italic">Why recommended: {rec.explanation}</p>
              <p className="text-sm text-blue-600 font-medium">
                Confidence Score: {rec.confidence_score}/10
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-500">
          No recommendations yet. Set your preferences and browse some products!
        </p>
      )}
    </div>
  );
};

export default Recommendations;
