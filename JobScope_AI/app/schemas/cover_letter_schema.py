from pydantic import BaseModel
from typing import List

class CoverLetterRequest(BaseModel):
    name: str
    role: str
    company: str
    skills: List[str]