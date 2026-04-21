from fastapi import APIRouter, HTTPException
from app.services.ai_service import get_ai_response
from app.models.chat_model import ChatRequest, ChatResponse
from typing import Union

router = APIRouter()

@router.post("/", 
             response_model=ChatResponse,
             summary="Send a chat message",
             description="Send a message to the AI assistant and get a response. The endpoint accepts a list of messages in a conversation format.",
             responses={
                 200: {"model": ChatResponse, "description": "Successful response from AI"},
                 500: {"description": "Internal server error"}
             })
async def send_message(request: ChatRequest) -> Union[ChatResponse, dict]:
    """
    Process a chat message and return AI response.
    
    - **messages**: List of message objects, each containing:
        - **role**: The role of the message sender (system, user, assistant)
        - **content**: The text content of the message
    
    Example request body:
    ```json
    {
        "messages": [
            {"role": "system", "content": "You are a helpful assistant."},
            {"role": "user", "content": "Hello, how are you?"}
        ]
    }
    ```
    """
    try:
        # Convert pydantic models to dictionaries for the AI service
        messages_dict = [msg.model_dump() if hasattr(msg, 'model_dump') else msg for msg in request.messages]
        
        response = await get_ai_response(messages_dict)
        return response
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error processing request: {str(e)}"
        )