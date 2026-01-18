"""
Chat application models.
Defines ChatMessage model for storing group chat messages.
"""

from django.db import models
from django.contrib.auth.models import User


class ChatMessage(models.Model):
    """
    ChatMessage model stores messages in a shared group chat.
    
    Fields:
    - sender: User who sent the message
    - message: The content of the message
    - timestamp: When the message was created
    
    All messages are visible to all logged-in users.
    """
    
    sender = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='chat_messages'
    )
    message = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        # Order messages by timestamp (oldest first for chat display)
        ordering = ['timestamp']

    def __str__(self):
        return f"{self.sender.username}: {self.message[:50]}"
