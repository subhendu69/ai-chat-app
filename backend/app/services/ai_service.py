import os
from dotenv import load_dotenv
from openai import AsyncOpenAI
from typing import List, Dict

# Load environment variables
load_dotenv()

# Cline API client (async version)
client = AsyncOpenAI(
    base_url="https://api.cline.bot/api/v1",
    api_key=os.getenv("dev_key"),
)

async def get_ai_response(messages: List[Dict[str, str]]) -> dict:
    """
    Send messages to the AI model and get a response.
    
    Args:
        messages: List of message dictionaries with 'role' and 'content' keys
        
    Returns:
        Dictionary with 'role' and 'content' keys, and optionally 'error' flag
    """
    try:
        # Convert messages to the format expected by OpenAI API
        formatted_messages = []
        for msg in messages:
            if isinstance(msg, dict):
                formatted_messages.append({
                    "role": msg.get("role", "user"),
                    "content": msg.get("content", "")
                })
            else:
                # Handle pydantic model objects
                formatted_messages.append({
                    "role": getattr(msg, "role", "user"),
                    "content": getattr(msg, "content", "")
                })
        
        # Call API
        response = await client.chat.completions.create(
            model="openai/gpt-4o-mini",
            messages=formatted_messages,
        )

        # Extract content from response
        content = None

        # OpenAI-style response with nested structure
        if hasattr(response, "choices") and response.choices:
            try:
                choice = response.choices[0]
                if hasattr(choice, "message"):
                    if hasattr(choice.message, "content"):
                        content = choice.message.content
                    elif hasattr(choice.message, "dict") and isinstance(choice.message.dict(), dict):
                        content = choice.message.dict().get("content")
            except Exception:
                content = None

        # Fallback: Check if response has a data attribute with the actual response
        if not content and hasattr(response, "data") and response.data:
            try:
                data = response.data
                if isinstance(data, dict) and "choices" in data:
                    content = data["choices"][0].get("message", {}).get("content")
            except Exception:
                content = None

        # Fallback (Cline/custom APIs)
        if not content and hasattr(response, "message"):
            content = response.message

        if not content and hasattr(response, "content"):
            content = response.content

        # Last fallback
        if not content:
            # Try to extract from dict representation
            try:
                response_dict = response.dict() if hasattr(response, "dict") else dict(response)
                if "choices" in response_dict:
                    content = response_dict["choices"][0].get("message", {}).get("content", str(response))
                else:
                    content = str(response)
            except Exception:
                content = str(response)

        return {
            "role": "assistant",
            "content": content
        }

    except Exception as e:
        # Log the error
        print("AI ERROR:", repr(e))

        # Return error response
        return {
            "role": "assistant",
            "content": f"Backend error: {str(e)}",
            "error": True
        }