from fastapi import APIRouter
from app.schemas.ats_schema import ATSRequest
from app.services.ats_service import analyze_resume
from app.database.mongo import history_collection

router = APIRouter(prefix="/ai", tags=["AI"])


@router.post("/ats-check")
def ats_check(data: ATSRequest):

    result = analyze_resume(data)

    history_collection.insert_one({
        "type": "ats_check",
        "result": result
    })

    return result