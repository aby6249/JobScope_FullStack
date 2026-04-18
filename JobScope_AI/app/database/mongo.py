from pymongo import MongoClient
from app.config import MONGO_URL

client = MongoClient(MONGO_URL)

db = client["jobscope_ai"]

history_collection = db["ai_history"]