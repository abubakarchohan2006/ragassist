from fastapi import APIRouter,Depends, HTTPException, Response, Cookie  , Request
from schemas.user import UserCreate, UserLogin
from sqlalchemy.orm import Session
from database.connection import get_db
from models import User, RefreshToken
from core.hashing import hash_password, verify_hash_password
from core import create_access_token,decode_access_token,create_refresh_token,hash_refresh_token,get_current_user
from datetime import datetime,timezone
from typing import Annotated
from schemas import UserResponse

router = APIRouter(prefix="/user", tags=["users"])

@router.post("/register")
async def register_users(data:UserCreate, db:Session = Depends(get_db)):
    hashing_user_password = hash_password(data.password)
    existence_of_user = db.query(User).filter_by(email = data.email).first()
    if not existence_of_user: 
        user_data = User(email= data.email,hash_password=hashing_user_password)
        db.add(user_data)
        db.commit()
        return True
    else:
        raise HTTPException(status_code=409, detail="Email Already Exists")   

@router.post("/login")
async def login_users(data:UserLogin,   response:Response , db:Session = Depends(get_db)):
    user_data = db.query(User).filter_by(email = data.email).first()

    if user_data:
        veryfying_user_pass = verify_hash_password(data.password, user_data.hash_password)
        if veryfying_user_pass:
            
            access_token = create_access_token({"sub": str(user_data.id)})
            refreshToken = create_refresh_token()
            hashing_refreshToken = hash_refresh_token(refreshToken)

            response.set_cookie(
                key="access_token",
                value=access_token,
                httponly=True,
                secure=False,
                samesite="lax",
                max_age=59*60
            )

            response.set_cookie(
                            key="refresh_token",
                            value=refreshToken,
                            httponly=True,
                            secure=False,
                            samesite="lax",
                            max_age=7*24*60*60
            )

            refreshtoken = RefreshToken(
                user_id= user_data.id,
                token_hash= hashing_refreshToken
            )
            try:
                db.add(refreshtoken)
                db.commit()
            except Exception as e:
                db.rollback()  
                raise HTTPException(status_code=401, detail="Error")              

            return True
        else:
            raise HTTPException(status_code=401, detail="Incorrect Password")    
    else:
        raise HTTPException(status_code=401, detail="User not found")   

@router.get("/current-user", response_model=UserResponse)
async def current_user(user = Depends(get_current_user) ):
    return user
        
@router.post("/refresh")
async def refresh_token_user(response:Response, refresh_token:  Annotated[str | None, Cookie()] = None, db:Session = Depends(get_db)):
    try:
        refreshtoken = refresh_token

        if not refreshtoken:
            raise HTTPException(status_code=401, detail="No Refresh Token")

        hash_refreshtoken = hash_refresh_token(refreshtoken)
        db_refreshtoken = db.query(RefreshToken).filter_by(token_hash=hash_refreshtoken).first()

        if not db_refreshtoken:
            raise HTTPException(status_code=401, detail="No Refresh Token")

        if db_refreshtoken.revoked:
            raise HTTPException(status_code=401, detail="Revoked refresh token")

        if datetime.now(timezone.utc) >= db_refreshtoken.expires_at:
            db.delete(db_refreshtoken)
            db.commit()
            response.delete_cookie(
                key="refresh_token"
            )
            raise HTTPException(status_code=401, detail="refresh token expired")

        
        user_id = db_refreshtoken.user_id
        
        if user_id:
            access_token = create_access_token({"sub": str(user_id)})
            response.set_cookie(
                key="access_token",
                value=access_token,
                httponly=True,
                secure=False,
                samesite="lax",
                max_age=59*60
            )
            return True
    except HTTPException:
            raise
    except Exception:
            raise HTTPException(status_code=401, detail="Invalid or expired access token")
    
@router.post("/logout")
async def logout_user(response:Response,db: Session = Depends(get_db),access_token:  Annotated[str | None, Cookie()] = None, refresh_token:  Annotated[str | None, Cookie()] = None):
    if not access_token and not refresh_token:
        raise HTTPException(status_code=401, detail="No access or refresh Token was Found")

    response.delete_cookie(
                    key="refresh_token"
    )

    response.delete_cookie(
                        key="access_token"
    )

    if refresh_token:
        db.query(RefreshToken).filter_by(
            token_hash=hash_refresh_token(refresh_token)
        ).update({"revoked": True})
        db.commit()

    return True

