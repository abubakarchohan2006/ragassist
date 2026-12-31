from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv
import os

load_dotenv()

engine = create_engine(os.getenv("DATABASE_URL"))
Sessionlocal = sessionmaker(bind=engine,    autoflush=False,    autocommit=False)

def get_db():
    db = Sessionlocal()
    try:
        yield db
    finally:
        db.close()
    
