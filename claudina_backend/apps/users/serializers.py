from rest_framework import serializers
from django.contrib.auth import authenticate
from django.contrib.auth.password_validation import validate_password
from .models import User


class UserSerializer(serializers.ModelSerializer):
    """Serializer para el modelo User."""
    
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'role', 'phone', 'is_active', 'is_verified', 'phone_verified',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class UserCreateSerializer(serializers.ModelSerializer):
    """Serializer para crear usuarios."""
    password = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = [
            'username', 'email', 'first_name', 'last_name',
            'role', 'phone', 'password'
        ]
    
    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class UserUpdateSerializer(serializers.ModelSerializer):
    """Serializer para actualizar usuarios."""
    
    class Meta:
        model = User
        fields = [
            'email', 'first_name', 'last_name', 'role', 'phone', 'is_active'
        ]


class UserRegistrationSerializer(serializers.ModelSerializer):
    """Serializer para registro de usuarios."""
    password = serializers.CharField(write_only=True, validators=[validate_password])
    password_confirm = serializers.CharField(write_only=True)
    
    class Meta:
        model = User
        fields = [
            'username', 'email', 'first_name', 'last_name', 'phone', 
            'password', 'password_confirm'
        ]
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Las contraseñas no coinciden.")
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        
        # Enviar email de verificación
        user.send_email_verification()
        
        return user


class LoginSerializer(serializers.Serializer):
    """Serializer para login con username o email."""
    username_or_email = serializers.CharField()
    password = serializers.CharField()
    
    def validate(self, attrs):
        username_or_email = attrs.get('username_or_email')
        password = attrs.get('password')
        
        if username_or_email and password:
            # Intentar autenticar con username primero
            user = authenticate(username=username_or_email, password=password)
            
            # Si no funciona, intentar con email
            if not user:
                try:
                    user_obj = User.objects.get(email=username_or_email)
                    user = authenticate(username=user_obj.username, password=password)
                except User.DoesNotExist:
                    pass
            
            if not user:
                raise serializers.ValidationError('Credenciales inválidas.')
            
            if not user.is_active:
                raise serializers.ValidationError('La cuenta está desactivada.')
            
            if not user.is_verified:
                raise serializers.ValidationError('Debes verificar tu email antes de iniciar sesión.')
            
            if not user.is_approved:
                raise serializers.ValidationError('Tu cuenta está pendiente de aprobación por un administrador.')
            
            attrs['user'] = user
        else:
            raise serializers.ValidationError('Debe proporcionar username/email y password.')
        
        return attrs


class EmailVerificationSerializer(serializers.Serializer):
    """Serializer para verificación de email."""
    token = serializers.UUIDField()


class PhoneVerificationSerializer(serializers.Serializer):
    """Serializer para verificación de teléfono."""
    code = serializers.CharField(max_length=6, min_length=6)


class PasswordResetSerializer(serializers.Serializer):
    """Serializer para reset de contraseña."""
    email = serializers.EmailField()


class PasswordResetConfirmSerializer(serializers.Serializer):
    """Serializer para confirmar reset de contraseña."""
    token = serializers.UUIDField()
    new_password = serializers.CharField(validators=[validate_password])
    new_password_confirm = serializers.CharField()
    
    def validate(self, attrs):
        if attrs['new_password'] != attrs['new_password_confirm']:
            raise serializers.ValidationError("Las contraseñas no coinciden.")
        return attrs


class UserApprovalSerializer(serializers.ModelSerializer):
    """Serializer para aprobación de usuarios por admin."""
    
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 'phone',
            'is_verified', 'phone_verified', 'is_approved', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class PendingUsersSerializer(serializers.ModelSerializer):
    """Serializer para usuarios pendientes de aprobación."""
    
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name', 'phone',
            'is_verified', 'phone_verified', 'created_at'
        ]
        read_only_fields = ['id', 'created_at'] 