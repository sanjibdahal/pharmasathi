from fastapi import FastAPI, APIRouter, HTTPException, UploadFile, File
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import bcrypt

# LLM integration: try to import real integration, otherwise provide lightweight fallback stubs
try:
    from emergentintegrations.llm.chat import LlmChat, UserMessage
except Exception:
    # If the external package is not available (e.g. in dev or CI), use simple stubs
    # Install the real package in production (pip install emergentintegrations) to enable AI features.
    class UserMessage:
        def __init__(self, text: str):
            self.text = text

    class LlmChat:
        def __init__(self, api_key: str = None, session_id: str = None, system_message: str = None):
            self.api_key = api_key
            self.session_id = session_id
            self.system_message = system_message

        def with_model(self, provider: str, model: str):
            # keep chaining behavior consistent with the real client
            return self

        async def send_message(self, user_message: UserMessage):
            # return a simple fallback message; this keeps the application functional
            return "AI service temporarily unavailable. A specialist will review your query soon."

import base64

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: str
    password: str
    name: str
    role: str  # 'user' or 'pharmacist'
    phone: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: str
    password: str
    name: str
    role: str = "user"
    phone: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str

class Drug(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    purpose: str
    dosage: str
    frequency: str
    duration: str
    route_of_administration: str
    timing: str
    special_information: Optional[str] = None
    side_effects: Optional[str] = None
    adverse_effects: Optional[str] = None
    preventive_measures: Optional[str] = None
    contraindications: Optional[str] = None
    storage: Optional[str] = None
    precautions: Optional[str] = None
    language: str = "en"  # en or ne
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DrugCreate(BaseModel):
    name: str
    purpose: str
    dosage: str
    frequency: str
    duration: str
    route_of_administration: str
    timing: str
    special_information: Optional[str] = None
    side_effects: Optional[str] = None
    adverse_effects: Optional[str] = None
    preventive_measures: Optional[str] = None
    contraindications: Optional[str] = None
    storage: Optional[str] = None
    precautions: Optional[str] = None
    language: str = "en"

class Disease(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    causes: str
    pathophysiology: Optional[str] = None
    symptoms: str
    diagnosis: Optional[str] = None
    preventive_measures: str
    otc_drugs: Optional[str] = None
    advice: str
    language: str = "en"
    images: Optional[List[str]] = []
    videos: Optional[List[str]] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DiseaseCreate(BaseModel):
    name: str
    causes: str
    pathophysiology: Optional[str] = None
    symptoms: str
    diagnosis: Optional[str] = None
    preventive_measures: str
    otc_drugs: Optional[str] = None
    advice: str
    language: str = "en"
    images: Optional[List[str]] = []
    videos: Optional[List[str]] = []

class HealthEducation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    category: str  # hygiene, nutrition, exercise, vaccination, mental_health
    content: str
    language: str = "en"
    image_url: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class HealthEducationCreate(BaseModel):
    title: str
    category: str
    content: str
    language: str = "en"
    image_url: Optional[str] = None

class Query(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    user_name: str
    query_text: str
    query_images: Optional[List[str]] = []
    ai_response: Optional[str] = None
    specialist_response: Optional[str] = None
    status: str = "pending"  # pending, ai_responded, specialist_reviewed
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    reviewed_at: Optional[datetime] = None
    reviewed_by: Optional[str] = None

class QueryCreate(BaseModel):
    user_id: str
    user_name: str
    query_text: str
    query_images: Optional[List[str]] = []

class SpecialistReview(BaseModel):
    specialist_response: str
    reviewed_by: str

class Consultation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    user_name: str
    pharmacist_id: Optional[str] = None
    pharmacist_name: Optional[str] = None
    status: str = "waiting"  # waiting, active, completed
    consultation_type: str  # text, video, audio
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    completed_at: Optional[datetime] = None

class ConsultationCreate(BaseModel):
    user_id: str
    user_name: str
    consultation_type: str

class ChatMessage(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    consultation_id: str
    sender_id: str
    sender_name: str
    message_type: str  # text, image, audio
    content: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ChatMessageCreate(BaseModel):
    consultation_id: str
    sender_id: str
    sender_name: str
    message_type: str
    content: str

# Auth Endpoints
@api_router.post("/auth/register", response_model=User)
async def register(user_data: UserCreate):
    # Check if user exists
    existing_user = await db.users.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_obj = User(**user_data.model_dump())
    doc = user_obj.model_dump()
    
    # Hash the password
    hashed_password = bcrypt.hashpw(user_data.password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')
    doc['password'] = hashed_password
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.users.insert_one(doc)
    return user_obj

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Verify the hashed password
    if not bcrypt.checkpw(credentials.password.encode('utf-8'), user["password"].encode('utf-8')):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    return {
        "id": user["id"],
        "email": user["email"],
        "name": user["name"],
        "role": user["role"],
        "phone": user.get("phone")
    }

# Drug Endpoints
@api_router.post("/drugs", response_model=Drug)
async def create_drug(drug_data: DrugCreate):
    drug_obj = Drug(**drug_data.model_dump())
    doc = drug_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.drugs.insert_one(doc)
    return drug_obj

@api_router.get("/drugs", response_model=List[Drug])
async def get_drugs(language: str = "en", search: str = ""):
    query = {"language": language}
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"purpose": {"$regex": search, "$options": "i"}}
        ]
    
    drugs = await db.drugs.find(query, {"_id": 0}).to_list(1000)
    for drug in drugs:
        if isinstance(drug.get('created_at'), str):
            drug['created_at'] = datetime.fromisoformat(drug['created_at'])
    
    return drugs

@api_router.get("/drugs/{drug_id}", response_model=Drug)
async def get_drug(drug_id: str):
    drug = await db.drugs.find_one({"id": drug_id}, {"_id": 0})
    if not drug:
        raise HTTPException(status_code=404, detail="Drug not found")
    
    if isinstance(drug.get('created_at'), str):
        drug['created_at'] = datetime.fromisoformat(drug['created_at'])
    
    return drug

# Disease Endpoints
@api_router.post("/diseases", response_model=Disease)
async def create_disease(disease_data: DiseaseCreate):
    disease_obj = Disease(**disease_data.model_dump())
    doc = disease_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.diseases.insert_one(doc)
    return disease_obj

@api_router.get("/diseases", response_model=List[Disease])
async def get_diseases(language: str = "en", search: str = ""):
    query = {"language": language}
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"symptoms": {"$regex": search, "$options": "i"}}
        ]
    
    diseases = await db.diseases.find(query, {"_id": 0}).to_list(1000)
    for disease in diseases:
        if isinstance(disease.get('created_at'), str):
            disease['created_at'] = datetime.fromisoformat(disease['created_at'])
    
    return diseases

@api_router.get("/diseases/{disease_id}", response_model=Disease)
async def get_disease(disease_id: str):
    disease = await db.diseases.find_one({"id": disease_id}, {"_id": 0})
    if not disease:
        raise HTTPException(status_code=404, detail="Disease not found")
    
    if isinstance(disease.get('created_at'), str):
        disease['created_at'] = datetime.fromisoformat(disease['created_at'])
    
    return disease

# Health Education Endpoints
@api_router.post("/health-education", response_model=HealthEducation)
async def create_health_education(edu_data: HealthEducationCreate):
    edu_obj = HealthEducation(**edu_data.model_dump())
    doc = edu_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    
    await db.health_education.insert_one(doc)
    return edu_obj

@api_router.get("/health-education", response_model=List[HealthEducation])
async def get_health_education(language: str = "en", category: str = ""):
    query = {"language": language}
    if category:
        query["category"] = category
    
    education = await db.health_education.find(query, {"_id": 0}).to_list(1000)
    for edu in education:
        if isinstance(edu.get('created_at'), str):
            edu['created_at'] = datetime.fromisoformat(edu['created_at'])
    
    return education

# Query Endpoints
@api_router.post("/queries", response_model=Query)
async def create_query(query_data: QueryCreate):
    query_obj = Query(**query_data.model_dump())
    
    # Get AI response using Gemini
    try:
        api_key = os.environ.get('EMERGENT_LLM_KEY')
        chat = LlmChat(
            api_key=api_key,
            session_id=query_obj.id,
            system_message="You are a helpful pharmacist assistant. Provide accurate, helpful information about medicines, health queries, and general health advice. Always recommend consulting a licensed pharmacist or doctor for serious medical concerns."
        ).with_model("gemini", "gemini-2.5-pro")
        
        user_message = UserMessage(text=query_data.query_text)
        ai_response = await chat.send_message(user_message)
        
        query_obj.ai_response = ai_response
        query_obj.status = "ai_responded"
    except Exception as e:
        logging.error(f"AI response error: {e}")
        query_obj.ai_response = "AI service temporarily unavailable. A specialist will review your query soon."
        query_obj.status = "pending"
    
    doc = query_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    if doc.get('reviewed_at'):
        doc['reviewed_at'] = doc['reviewed_at'].isoformat()
    
    await db.queries.insert_one(doc)
    return query_obj

@api_router.get("/queries", response_model=List[Query])
async def get_queries(user_id: Optional[str] = None, status: Optional[str] = None):
    query = {}
    if user_id:
        query["user_id"] = user_id
    if status:
        query["status"] = status
    
    queries = await db.queries.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for q in queries:
        if isinstance(q.get('created_at'), str):
            q['created_at'] = datetime.fromisoformat(q['created_at'])
        if q.get('reviewed_at') and isinstance(q['reviewed_at'], str):
            q['reviewed_at'] = datetime.fromisoformat(q['reviewed_at'])
    
    return queries

@api_router.patch("/queries/{query_id}/review")
async def review_query(query_id: str, review_data: SpecialistReview):
    update_data = {
        "specialist_response": review_data.specialist_response,
        "reviewed_by": review_data.reviewed_by,
        "reviewed_at": datetime.now(timezone.utc).isoformat(),
        "status": "specialist_reviewed"
    }
    
    result = await db.queries.update_one(
        {"id": query_id},
        {"$set": update_data}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Query not found")
    
    return {"message": "Query reviewed successfully"}

# Consultation Endpoints
@api_router.post("/consultations", response_model=Consultation)
async def create_consultation(consultation_data: ConsultationCreate):
    consultation_obj = Consultation(**consultation_data.model_dump())
    doc = consultation_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    if doc.get('completed_at'):
        doc['completed_at'] = doc['completed_at'].isoformat()
    
    await db.consultations.insert_one(doc)
    return consultation_obj

@api_router.get("/consultations", response_model=List[Consultation])
async def get_consultations(user_id: Optional[str] = None, pharmacist_id: Optional[str] = None, status: Optional[str] = None):
    query = {}
    if user_id:
        query["user_id"] = user_id
    if pharmacist_id:
        query["pharmacist_id"] = pharmacist_id
    if status:
        query["status"] = status
    
    consultations = await db.consultations.find(query, {"_id": 0}).sort("created_at", -1).to_list(1000)
    for consultation in consultations:
        if isinstance(consultation.get('created_at'), str):
            consultation['created_at'] = datetime.fromisoformat(consultation['created_at'])
        if consultation.get('completed_at') and isinstance(consultation['completed_at'], str):
            consultation['completed_at'] = datetime.fromisoformat(consultation['completed_at'])
    
    return consultations

@api_router.patch("/consultations/{consultation_id}/accept")
async def accept_consultation(consultation_id: str, pharmacist_id: str, pharmacist_name: str):
    result = await db.consultations.update_one(
        {"id": consultation_id},
        {"$set": {"pharmacist_id": pharmacist_id, "pharmacist_name": pharmacist_name, "status": "active"}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Consultation not found")
    
    return {"message": "Consultation accepted"}

@api_router.patch("/consultations/{consultation_id}/complete")
async def complete_consultation(consultation_id: str):
    result = await db.consultations.update_one(
        {"id": consultation_id},
        {"$set": {"status": "completed", "completed_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Consultation not found")
    
    return {"message": "Consultation completed"}

# Chat Message Endpoints
@api_router.post("/chat-messages", response_model=ChatMessage)
async def create_chat_message(message_data: ChatMessageCreate):
    message_obj = ChatMessage(**message_data.model_dump())
    doc = message_obj.model_dump()
    doc['timestamp'] = doc['timestamp'].isoformat()
    
    await db.chat_messages.insert_one(doc)
    return message_obj

@api_router.get("/chat-messages/{consultation_id}", response_model=List[ChatMessage])
async def get_chat_messages(consultation_id: str):
    messages = await db.chat_messages.find({"consultation_id": consultation_id}, {"_id": 0}).sort("timestamp", 1).to_list(1000)
    for message in messages:
        if isinstance(message.get('timestamp'), str):
            message['timestamp'] = datetime.fromisoformat(message['timestamp'])
    
    return messages

# Pharmacist list endpoint
@api_router.get("/pharmacists")
async def get_pharmacists():
    pharmacists = await db.users.find({"role": "pharmacist"}, {"_id": 0, "password": 0}).to_list(1000)
    return pharmacists

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()