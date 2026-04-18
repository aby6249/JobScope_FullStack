from pydantic import BaseModel
from typing import List

class InterviewRequest(BaseModel):
    role: str
    experience: int
    tech_stack: List[str]