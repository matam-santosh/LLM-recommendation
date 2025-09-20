from dotenv import load_dotenv
load_dotenv(".env.example")
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
from pydantic import BaseModel
from typing import List

from services.llm_service import LLMService
from services.product_service import ProductService

app = FastAPI(title="AI Product Recommendation API")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

# Initialize services
product_service = ProductService()
llm_service = LLMService()

# Define request models
class UserPreferences(BaseModel):
    priceRange: str = "all"
    categories: List[str] = []
    brands: List[str] = []

class RecommendationRequest(BaseModel):
    preferences: UserPreferences
    browsing_history: List[str] = []

@app.get("/health")
async def health_check():
    """
    Simple health check endpoint
    """
    return {"status": "ok", "service": "AI Product Recommendation API"}

@app.get("/api/products")
async def get_products():
    """
    Return the full product catalog
    """
    # return {"products": product_service.get_all_products()}
    return product_service.get_all_products()

@app.post("/api/recommendations")
async def get_recommendations(request: RecommendationRequest):
    """
    Generate personalized product recommendations based on user preferences
    and browsing history
    """
    # Extract user preferences and browsing history from request
    user_preferences = request.preferences.dict()
    browsing_history = request.browsing_history

    # Generate recommendations
    recommendations = llm_service.generate_recommendations(
        user_preferences,
        browsing_history,
        product_service.get_all_products()
    )

    return recommendations

# Custom exception handler for user-friendly error messages
@app.exception_handler(Exception)
async def generic_exception_handler(request: Request, exc: Exception):
    return {
        "success": False,
        "error": str(exc),
        "message": "An error occurred while processing your request"
    }

if __name__ == "__main__":
    # Run the API with uvicorn
    uvicorn.run("app:app", host="0.0.0.0", port=8000, reload=True)
