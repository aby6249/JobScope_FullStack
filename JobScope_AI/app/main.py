from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import cover_letter
from app.routers import ats_feedback
from app.routers import interview_questions

app = FastAPI(title="JobScope AI Service")


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(cover_letter.router)
app.include_router(ats_feedback.router)
app.include_router(interview_questions.router)