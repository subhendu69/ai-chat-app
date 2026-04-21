# 🤖 AI Chat Application (Angular + FastAPI)

A full-stack AI-powered chat application where the frontend is built using **Angular** and the backend is built using **FastAPI** with an AI model integration.

---

## 📌 Features

- 💬 Real-time chat UI (Angular)
- 🤖 AI-powered responses (Python backend)
- ⚡ FastAPI REST API integration
- 🔄 Auto-scroll chat window
- ⌨️ Enter key to send messages
- 🔔 Loading indicator while waiting for AI response

---

## 🏗️ Tech Stack

### Frontend
- Angular
- TypeScript
- HTML/CSS
- RxJS

### Backend
- FastAPI
- Python
- Pydantic
- Async AI API integration

---

## 📁 Project Structure



project-root/
│
├── frontend/ # Angular UI
├── backend/ # FastAPI backend
│ ├── app/
│ ├── main.py
│ ├── ai_service.py
│
└── README.md


---

## 🚀 How to Run

### 🔧 Backend (FastAPI)

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload

Backend runs at:

http://127.0.0.1:8000

create .env file in backend root and paste your openapi 
and accordingly ai_service.py you can modify


