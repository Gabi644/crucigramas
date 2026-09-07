from django.urls import path
from api.views.auth import GoogleLogin

urlpatterns = [
    path('auth/google/', GoogleLogin.as_view(), name='google_login'),
]
