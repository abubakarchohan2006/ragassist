def register_user(client, email="test@example.com", password="Password123"):
    return client.post(
        "/user/register",
        json={
            "email": email,
            "password": password,
        },
    )


def login_user(client, email="test@example.com", password="Password123"):
    return client.post(
        "/user/login",
        json={
            "email": email,
            "password": password,
        },
    )


# -------------------------
# REGISTER TESTS
# -------------------------

def test_register_success(client):
    response = register_user(client)

    assert response.status_code == 200
    assert response.json() is True


def test_register_duplicate_email(client):
    register_user(client)

    response = register_user(client)

    assert response.status_code == 409
    assert response.json()["detail"] == "Email Already Exists"


def test_password_is_hashed(client, db_session):
    from models import User

    register_user(client)

    user = db_session.query(User).filter_by(
        email="test@example.com"
    ).first()

    assert user is not None
    assert user.hash_password != "Password123"


# -------------------------
# LOGIN TESTS
# -------------------------

def test_login_success(client):
    register_user(client)

    response = login_user(client)

    assert response.status_code == 200
    assert response.json() is True

    assert "access_token" in client.cookies
    assert "refresh_token" in client.cookies

    cookies = response.headers.get_list("set-cookie")

    assert any("access_token" in cookie and "httponly" in cookie.lower() for cookie in cookies)
    assert any("refresh_token" in cookie and "httponly" in cookie.lower() for cookie in cookies)


def test_login_wrong_password(client):
    register_user(client)

    response = login_user(
        client,
        password="WrongPassword",
    )

    assert response.status_code == 401
    assert response.json()["detail"] == "Incorrect Password"


def test_login_unknown_user(client):
    response = login_user(client)

    assert response.status_code == 401
    assert response.json()["detail"] == "User not found"


# -------------------------
# CURRENT USER TESTS
# -------------------------

def test_current_user_without_cookie(client):
    response = client.get("/user/current-user")

    assert response.status_code == 401
    assert response.json()["detail"] == "no access token"


def test_current_user_success(client):
    register_user(client)
    login_user(client)

    response = client.get("/user/current-user")

    assert response.status_code == 200

    data = response.json()

    assert data["email"] == "test@example.com"
    assert "id" in data
    assert "hash_password" not in data


def test_current_user_invalid_token(client):
    client.cookies.set("access_token", "invalid-token")

    response = client.get("/user/current-user")

    assert response.status_code == 401


# -------------------------
# REFRESH TOKEN TESTS
# -------------------------

def test_refresh_without_cookie(client):
    response = client.post("/user/refresh")

    assert response.status_code == 401
    assert response.json()["detail"] == "No Refresh Token"


def test_refresh_success(client):
    register_user(client)
    login_user(client)

    response = client.post("/user/refresh")

    assert response.status_code == 200
    assert response.json() is True
    assert "access_token" in client.cookies


# -------------------------
# LOGOUT TESTS
# -------------------------

def test_logout_without_cookies(client):
    response = client.post("/user/logout")

    assert response.status_code == 401
    assert "No access or refresh Token" in response.json()["detail"]


def test_logout_success(client):
    register_user(client)
    login_user(client)

    assert "access_token" in client.cookies
    assert "refresh_token" in client.cookies

    response = client.post("/user/logout")

    assert response.status_code == 200
    assert response.json() is True

    assert "access_token" not in client.cookies
    assert "refresh_token" not in client.cookies
