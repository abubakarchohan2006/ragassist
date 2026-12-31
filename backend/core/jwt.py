import jwt
from datetime import datetime,timezone, timedelta
import os
from dotenv import load_dotenv

load_dotenv()

def create_access_token(data):
    copied_data = data.copy()
    payload = copied_data
    exp = datetime.now(timezone.utc) + timedelta(minutes=59)
    payload.update({"exp" : exp})
    token = jwt.encode(
        payload, 
        os.getenv("SECRET"),
        algorithm=os.getenv("ALGORITHM")

    )
    return token


def decode_access_token(token):
    payload = jwt.decode(
            token, 
            os.getenv("SECRET"),
            algorithms=os.getenv("ALGORITHM")
    
    )
    return payload
