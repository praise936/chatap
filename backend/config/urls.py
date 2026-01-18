"""
Main URL configuration for the chat application.
Routes all API endpoints for authentication and chat.
"""

from django.urls import path, include

urlpatterns = [
    # User authentication endpoints (register, login, refresh token)
    path('api/users/', include('users.urls')),
    
    # Chat endpoints (send message, get conversation)
    path('api/chat/', include('chat.urls')),
]
