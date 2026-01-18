"""
URL routing for users app.
Maps authentication endpoints to views.
"""

from django.urls import path
from .views import RegisterView, LoginView, RefreshTokenView, CurrentUserView

urlpatterns = [
    # User registration
    path('register/', RegisterView.as_view(), name='register'),
    
    # User login
    path('login/', LoginView.as_view(), name='login'),
    
    # Refresh JWT access token
    path('refresh/', RefreshTokenView.as_view(), name='refresh'),
    
    # Get current authenticated user info
    path('me/', CurrentUserView.as_view(), name='current_user'),
]
