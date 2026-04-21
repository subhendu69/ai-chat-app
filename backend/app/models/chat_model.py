from pydantic import BaseModel, Field
from typing import List, Dict, Optional

class Message(BaseModel):
    """Represents a single message in the chat conversation."""
    role: str = Field(..., description="The role of the message sender (e.g., 'user', 'assistant', 'system')")
    content: str = Field(..., description="The content of the message")

class ChatRequest(BaseModel):
    """Request body for chat endpoint."""
    messages: List[Message] = Field(..., description="List of messages in the conversation")
    
    model_config = {
        "json_schema_extra": {
            "examples": [
                {
                    "messages": [
                        {"role": "system", "content": "You are a helpful assistant."},
                        {"role": "user", "content": "Hello, how are you?"}
                    ]
                }
            ]
        }
    }

class ChatResponse(BaseModel):
    """Response body from chat endpoint."""
    role: str = Field(..., description="The role of the responder")
    content: str = Field(..., description="The response content")
    error: Optional[bool] = Field(default=False, description="Whether the response contains an error")