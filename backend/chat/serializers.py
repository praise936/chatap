

from rest_framework import serializers
from django.contrib.auth.models import User
from .models import ChatMessage


class UserSimpleSerializer(serializers.ModelSerializer):
   
    
    class Meta:
        model = User
        fields = ['id', 'username']


class ChatMessageSerializer(serializers.ModelSerializer):
    """
    Serializer for ChatMessage model.
    Includes sender information along with message details.
    """
    
    # Display full sender details
    sender = UserSimpleSerializer(read_only=True)
    
    class Meta:
        model = ChatMessage
        fields = ['id', 'sender', 'message', 'timestamp']
        read_only_fields = ['id', 'timestamp']


class SendMessageSerializer(serializers.Serializer):
    
    
    message = serializers.CharField(max_length=5000)
    
    def validate_message(self, value):
        """Validate that message is not empty."""
        if not value.strip():
            raise serializers.ValidationError("Message cannot be empty.")
        return value
