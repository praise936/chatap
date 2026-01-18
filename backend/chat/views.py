
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated

from .models import ChatMessage
from .serializers import ChatMessageSerializer, SendMessageSerializer


class SendMessageView(APIView):
    """
    API endpoint to send a new message to the group chat.
    
    POST /api/chat/send-message/
    {
        "message": "Hello everyone!"
    }
    
    Permission: Must be authenticated
    """
    
    permission_classes = [IsAuthenticated]
    
    def post(self, request):
        
        # Validate input data
        serializer = SendMessageSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )
        
        message_text = serializer.validated_data['message']
        
        # Create and save the message
        message = ChatMessage.objects.create(
            sender=request.user,
            message=message_text
        )
        
        # Return the created message
        serializer = ChatMessageSerializer(message)
        return Response(serializer.data, status=status.HTTP_201_CREATED)


class GetMessagesView(APIView):
    """
    API endpoint to get all messages from the group chat.
    
    GET /api/chat/messages/
    
    Returns all messages in the group chat, ordered by timestamp (oldest first).
    
    Permission: Must be authenticated
    """
    
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """
        Handle fetching all messages.
        
        Steps:
        1. Query all messages from database
        2. Order by timestamp (oldest first)
        3. Serialize and return
        """
        
        # Get all messages, ordered by timestamp (oldest first)
        messages = ChatMessage.objects.all().order_by('timestamp')
        
        # Serialize the messages
        serializer = ChatMessageSerializer(messages, many=True)
        return Response(serializer.data)


class GetConversationView(APIView):
    """DEPRECATED: This class is no longer used in group chat mode."""
    pass


class GetUsersListView(APIView):
    """DEPRECATED: This class is no longer used in group chat mode."""
    pass

