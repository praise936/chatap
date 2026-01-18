"""
Users app views.
Handle authentication: register, login, and token refresh.
"""

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate

from .serializers import RegisterSerializer, UserSerializer


class RegisterView(APIView):
    """
    API endpoint for user registration.
    
    POST /api/users/register/
    {
        "username": "john_doe",
        "password": "secure_password123",
        "password_confirm": "secure_password123"
    }
    
    Response: User object with JWT tokens
    Permission: Public (no authentication required)
    """
    
    permission_classes = [AllowAny]
    
    def post(self, request):
        """
        Handle user registration.
        
        Steps:
        1. Validate input using RegisterSerializer
        2. Create new user
        3. Generate JWT tokens
        4. Return user info and tokens
        """
        
        # Validate the input data
        serializer = RegisterSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create the user
        user = serializer.save()
        
        # Generate JWT tokens for the new user
        refresh = RefreshToken.for_user(user)
        
        # Return user info and tokens
        return Response({
            'user': UserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        }, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    """
    API endpoint for user login.
    
    POST /api/users/login/
    {
        "username": "john_doe",
        "password": "secure_password123"
    }
    
    Response: User object with JWT tokens
    Permission: Public (no authentication required)
    """
    
    permission_classes = [AllowAny]
    
    def post(self, request):
        """
        Handle user login.
        
        Steps:
        1. Get username and password from request
        2. Authenticate user
        3. Generate JWT tokens
        4. Return user info and tokens
        """
        
        username = request.data.get('username')
        password = request.data.get('password')
        
        # Validate that both fields are provided
        if not username or not password:
            return Response(
                {'error': 'Username and password required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Authenticate the user
        user = authenticate(username=username, password=password)
        
        if user is None:
            return Response(
                {'error': 'Invalid credentials'},
                status=status.HTTP_401_UNAUTHORIZED
            )
        
        # Generate JWT tokens
        refresh = RefreshToken.for_user(user)
        
        # Return user info and tokens
        return Response({
            'user': UserSerializer(user).data,
            'access': str(refresh.access_token),
            'refresh': str(refresh),
        })


class RefreshTokenView(APIView):
    """
    API endpoint to refresh JWT access token.
    
    POST /api/users/refresh/
    {
        "refresh": "refresh_token_here"
    }
    
    Response: New access token
    Permission: Public (no authentication required)
    """
    
    permission_classes = [AllowAny]
    
    def post(self, request):
        """
        Handle token refresh.
        
        Steps:
        1. Get refresh token from request
        2. Create new access token
        3. Return new access token
        """
        
        refresh_token = request.data.get('refresh')
        
        if not refresh_token:
            return Response(
                {'error': 'Refresh token required'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            # Create RefreshToken object and get new access token
            refresh = RefreshToken(refresh_token)
            return Response({
                'access': str(refresh.access_token),
            })
        except Exception as e:
            return Response(
                {'error': 'Invalid refresh token'},
                status=status.HTTP_401_UNAUTHORIZED
            )


class CurrentUserView(APIView):
    """
    API endpoint to get current authenticated user information.
    
    GET /api/users/me/
    
    Response: Current user object
    Permission: Must be authenticated
    """
    
    permission_classes = [IsAuthenticated]
    
    def get(self, request):
        """
        Handle getting current user information.
        
        Returns the authenticated user's information.
        """
        
        return Response(UserSerializer(request.user).data)
