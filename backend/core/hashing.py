from pwdlib import PasswordHash

password_hash = PasswordHash.recommended()

def hash_password(password:str):
    return password_hash.hash(password)

def verify_hash_password(password:str, store_password_hash):
    return password_hash.verify(password, store_password_hash)
