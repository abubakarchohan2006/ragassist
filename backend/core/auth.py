from fastapi import Request, Depends, HTTPException
from sqlalchemy.orm import Session
from database.connection import get_db
from core import decode_access_token
from models import User

async def get_current_user(request:Request, db:Session = Depends(get_db)):
    try:
        if not request.cookies.get("access_token"):
            raise HTTPException(status_code=401, detail="no access token")
        
        decoding_token = decode_access_token(request.cookies.get("access_token"))

        get_user = db.query(User).filter_by(id=int(decoding_token["sub"])).first()
        
        if not get_user:
            raise HTTPException(status_code=401, detail="not a valid user")
            
        return get_user
    
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid or expired access token")