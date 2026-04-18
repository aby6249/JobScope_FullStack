from pydantic import BaseModel
from typing import List


class ATSRequest(BaseModel):
    resume_text: str
    job_description: str
    user_experience: int
    user_stack: List[str]