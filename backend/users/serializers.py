"""
Users app serializers.
Handle user registration and token operations.
"""

from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password


class RegisterSerializer(serializers.Serializer):
    """
    Serializer for user registration.
    Validates username, password, and creates a new user.
    """
    
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(
        write_only=True,
        max_length=128,
        min_length=4
    )
    password_confirm = serializers.CharField(
        write_only=True,
        max_length=128,
        min_length=4
    )
    
    def validate_username(self, value):
        """Check if username already exists."""
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username already exists.")
        return value
    
    def validate(self, data):
        """Check if passwords match."""
        if data['password'] != data['password_confirm']:
            raise serializers.ValidationError("Passwords do not match.")
        return data
    
    def create(self, validated_data):
        """Create a new user with hashed password."""
        user = User.objects.create_user(
            username=validated_data['username'],
            password=validated_data['password']
        )
        return user


class UserSerializer(serializers.ModelSerializer):
    """
    Serializer for User model.
    Returns basic user information.
    """
    
    class Meta:
        model = User
        fields = ['id', 'username']
