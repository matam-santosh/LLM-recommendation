import os
import json
import re
from dotenv import load_dotenv
from config import config
from fastapi.responses import JSONResponse
import openai

# Load environment variables from .env

load_dotenv(".env.example") 

# Set OpenAI API key safely
openai.api_key = os.getenv("OPENAI_API_KEY")  # Make sure your .env has OPENAI_API_KEY=sk-....

class LLMService:
    """
    Service to handle interactions with the LLM API for recommendations
    """

    def __init__(self):
        self.model_name = config.get("MODEL_NAME", "gpt-3.5-turbo")
        self.max_tokens = config.get("MAX_TOKENS", 1000)
        self.temperature = config.get("TEMPERATURE", 0.0)

    def generate_recommendations(self, user_preferences, browsing_history, all_products):
        """
        Generate personalized product recommendations based on user preferences and browsing history
        """
        browsed_products = [
            next((p for p in all_products if str(p["id"]) == str(product_id)), None)
            for product_id in browsing_history
        ]
        browsed_products = [p for p in browsed_products if p]

        prompt = self._create_recommendation_prompt(user_preferences, browsed_products, all_products)

        print(prompt)

        try:
            response = openai.ChatCompletion.create(
                model=self.model_name,
                messages=[
                    {"role": "system", "content": "You are a helpful eCommerce product recommendation assistant."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=self.max_tokens,
                temperature=self.temperature
            )

            llm_output = response.choices[0].message['content']
            recommendations = self._parse_recommendation_response(llm_output, all_products)

            return {
                "success": True,
                "recommendations": recommendations,
                "count": len(recommendations)
            }

        except Exception as e:
            print(f"Error calling LLM API: {str(e)}")
            return {
                "success": False,
                "recommendations": [],
                "error": f"Failed to generate recommendations: {str(e)}"
            }

    def _create_recommendation_prompt(self, user_preferences, browsed_products, all_products):
        """
        Create a prompt for the LLM to generate recommendations
        """
        prompt = (
            "You are a smart eCommerce recommendation assistant.\n"
            "Your task is to suggest products **from the given catalog only**.\n"
            "Important rules:\n"
            "1. Prioritize items similar to the user’s browsing history.\n"
            "2. Use user preferences (priceRange, categories, brands) as secondary filters.\n"
            "3. Never recommend products not listed in the provided catalog.\n\n"
        )

        # Add user preferences
        prompt += "User Preferences:\n"
        if user_preferences:
            for key, value in user_preferences.items():
                prompt += f"- {key}: {value}\n"
        else:
            prompt += "- None\n"

        # Browsing history
        prompt += "\nBrowsing History:\n"
        if browsed_products:
            for product in browsed_products:
                prompt += f"- {product['name']} (Category: {product['category']}, Price: ${product['price']})\n"
        else:
            prompt += "- None\n"

        # Include a subset of catalog
        sample_products = all_products
        prompt += "\nAvailable Product Catalog:\n"
        for product in sample_products:
            prompt += f"- ID: {product['id']}, {product['name']} (Category: {product['category']}, Price: ${product['price']}, Brand: {product.get('brand', 'N/A')})\n"

        # Final instructions
        prompt += (
            "\nNow, recommend up to 5 products from the catalog.\n"
            "Your recommendations MUST:\n"
            "- Be strongly influenced by the browsing history.\n"
            "- Respect preferences if provided.\n"
            "- For each recommendation, provide:\n"
            "  • product_id\n"
            "  • explanation (why it matches browsing history/preferences)\n"
            "  • score (1–10 confidence)\n\n"
            "Return only a JSON array like this:\n"
            "[\n"
            "  {\"product_id\": \"123\", \"explanation\": \"Similar to browsed laptops in same price range\", \"score\": 9},\n"
            "  {\"product_id\": \"456\", \"explanation\": \"Matches brand preference and browsing history\", \"score\": 8}\n"
            "]\n"
            "Do not include any text outside the JSON."
        )
        return prompt

    def _parse_recommendation_response(self, llm_response, all_products):
        """
        Parse the LLM response to extract product recommendations
        """
        try:
            match = re.search(r"\[.*\]", llm_response, re.DOTALL)
            if not match:
                return []

            json_str = match.group(0)
            try:
                rec_data = json.loads(json_str)
            except json.JSONDecodeError:
                # Fix trailing commas
                cleaned = re.sub(r",\s*]", "]", json_str)
                rec_data = json.loads(cleaned)

            recommendations = []
            for rec in rec_data:
                product_id = rec.get("product_id")
                product_details = next((p for p in all_products if str(p["id"]) == str(product_id)), None)
                if product_details:
                    recommendations.append({
                        "product": product_details,
                        "explanation": rec.get("explanation", ""),
                        "confidence_score": rec.get("score", 5)
                    })
            return recommendations

        except Exception as e:
            print(f"Error parsing LLM response: {str(e)}")
            return []
