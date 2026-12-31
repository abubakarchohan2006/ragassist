from fastapi import FastAPI
from .routers import user,conversation,file,embedding,llm
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

origins = ["http://localhost:3000"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(user)
app.include_router(conversation)
app.include_router(file)
app.include_router(embedding)
app.include_router(llm)
