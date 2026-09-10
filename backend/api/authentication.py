from dj_rest_auth.jwt_auth import JWTCookieAuthentication
from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.exceptions import InvalidToken

class SafeJWTCookieAuthentication(JWTCookieAuthentication):
    """
    Custom authentication class that catches InvalidToken/AuthenticationFailed 
    exceptions (like expired cookies) and returns None instead of crashing the request.
    This allows AllowAny views (like public games or the login view) to continue
    processing as an AnonymousUser, and lets IsAuthenticated views handle the 401 properly.
    """
    def authenticate(self, request):
        try:
            return super().authenticate(request)
        except (AuthenticationFailed, InvalidToken):
            return None
