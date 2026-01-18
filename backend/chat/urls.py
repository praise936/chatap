"""
URL routing for chat application.
Maps HTTP endpoints to views.
"""

from django.urls import path
from .views import SendMessageView, GetMessagesView

urlpatterns = [
    # Send a new message to the group chat
    path('send-message/', SendMessageView.as_view(), name='send_message'),
    
    # Get all messages from the group chat
    path('messages/', GetMessagesView.as_view(), name='get_messages'),
]
