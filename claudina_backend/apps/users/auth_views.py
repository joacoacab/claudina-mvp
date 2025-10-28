from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model
from django.core.mail import send_mail
from django.conf import settings
from .serializers import (
    UserRegistrationSerializer, LoginSerializer, EmailVerificationSerializer,
    PhoneVerificationSerializer, PasswordResetSerializer, PasswordResetConfirmSerializer,
    PendingUsersSerializer, UserApprovalSerializer
)
import logging

User = get_user_model()
logger = logging.getLogger(__name__)


@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):
    """Registro de nuevos usuarios."""
    serializer = UserRegistrationSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        logger.info(f"Usuario registrado: {user.username}")
        
        return Response({
            'message': 'Usuario registrado exitosamente. Revisa tu email para verificar la cuenta.',
            'user_id': user.id,
            'email': user.email
        }, status=status.HTTP_201_CREATED)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login(request):
    """Login de usuarios."""
    serializer = LoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        
        # Generar tokens JWT
        refresh = RefreshToken.for_user(user)
        access_token = refresh.access_token
        
        logger.info(f"Usuario logueado: {user.username}")
        
        return Response({
            'access': str(access_token),
            'refresh': str(refresh),
            'user': {
                'id': user.id,
                'username': user.username,
                'email': user.email,
                'first_name': user.first_name,
                'last_name': user.last_name,
                'is_verified': user.is_verified,
                'phone_verified': user.phone_verified
            }
        }, status=status.HTTP_200_OK)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def verify_email(request):
    """Verificar email con token."""
    serializer = EmailVerificationSerializer(data=request.data)
    if serializer.is_valid():
        token = serializer.validated_data['token']
        
        try:
            user = User.objects.get(email_verification_token=token)
            if user.verify_email(token):
                logger.info(f"Email verificado para usuario: {user.username}")
                return Response({
                    'message': 'Email verificado exitosamente.'
                }, status=status.HTTP_200_OK)
            else:
                return Response({
                    'error': 'Token de verificación inválido.'
                }, status=status.HTTP_400_BAD_REQUEST)
        except User.DoesNotExist:
            return Response({
                'error': 'Token de verificación inválido.'
            }, status=status.HTTP_400_BAD_REQUEST)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def send_phone_verification(request):
    """Enviar código de verificación por WhatsApp/SMS."""
    user = request.user
    
    if user.phone_verified:
        return Response({
            'message': 'El teléfono ya está verificado.'
        }, status=status.HTTP_200_OK)
    
    if not user.phone:
        return Response({
            'error': 'No hay número de teléfono registrado.'
        }, status=status.HTTP_400_BAD_REQUEST)
    
    # Generar código de verificación
    code = user.generate_phone_verification_code()
    
    # Aquí integrarías con WhatsApp/SMS
    # Por ahora solo logueamos el código
    logger.info(f"Código de verificación para {user.phone}: {code}")
    
    return Response({
        'message': 'Código de verificación enviado.',
        'phone': user.phone[-4:].rjust(len(user.phone), '*')  # Mostrar solo últimos 4 dígitos
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def verify_phone(request):
    """Verificar teléfono con código."""
    serializer = PhoneVerificationSerializer(data=request.data)
    if serializer.is_valid():
        code = serializer.validated_data['code']
        user = request.user
        
        if user.verify_phone(code):
            logger.info(f"Teléfono verificado para usuario: {user.username}")
            return Response({
                'message': 'Teléfono verificado exitosamente.'
            }, status=status.HTTP_200_OK)
        else:
            return Response({
                'error': 'Código de verificación inválido.'
            }, status=status.HTTP_400_BAD_REQUEST)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def password_reset(request):
    """Solicitar reset de contraseña."""
    serializer = PasswordResetSerializer(data=request.data)
    if serializer.is_valid():
        email = serializer.validated_data['email']
        
        try:
            user = User.objects.get(email=email)
            # Generar nuevo token de verificación para reset
            user.email_verification_token = user.email_verification_token.__class__.generate()
            user.save()
            
            # Enviar email con link de reset
            reset_url = f"{settings.FRONTEND_URL}/reset-password?token={user.email_verification_token}"
            
            send_mail(
                subject='Reset de contraseña - Claudina',
                message=f"""
                Hola {user.get_full_name() or user.username},
                
                Para resetear tu contraseña, haz clic en el siguiente enlace:
                
                {reset_url}
                
                Si no solicitaste este reset, puedes ignorar este email.
                
                Saludos,
                Equipo Claudina
                """,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=False
            )
            
            logger.info(f"Reset de contraseña solicitado para: {email}")
            return Response({
                'message': 'Email de reset enviado.'
            }, status=status.HTTP_200_OK)
            
        except User.DoesNotExist:
            # Por seguridad, no revelamos si el email existe o no
            return Response({
                'message': 'Si el email existe, recibirás un enlace de reset.'
            }, status=status.HTTP_200_OK)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def password_reset_confirm(request):
    """Confirmar reset de contraseña."""
    serializer = PasswordResetConfirmSerializer(data=request.data)
    if serializer.is_valid():
        token = serializer.validated_data['token']
        new_password = serializer.validated_data['new_password']
        
        try:
            user = User.objects.get(email_verification_token=token)
            user.set_password(new_password)
            user.save()
            
            logger.info(f"Contraseña reseteada para usuario: {user.username}")
            return Response({
                'message': 'Contraseña actualizada exitosamente.'
            }, status=status.HTTP_200_OK)
            
        except User.DoesNotExist:
            return Response({
                'error': 'Token de reset inválido.'
            }, status=status.HTTP_400_BAD_REQUEST)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def logout(request):
    """Logout de usuario."""
    try:
        refresh_token = request.data["refresh"]
        token = RefreshToken(refresh_token)
        token.blacklist()
        
        logger.info(f"Usuario deslogueado: {request.user.username}")
        return Response({
            'message': 'Logout exitoso.'
        }, status=status.HTTP_200_OK)
    except Exception as e:
        return Response({
            'error': 'Error en logout.'
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def profile(request):
    """Obtener perfil del usuario autenticado."""
    user = request.user
    return Response({
        'id': user.id,
        'username': user.username,
        'email': user.email,
        'first_name': user.first_name,
        'last_name': user.last_name,
        'phone': user.phone,
        'role': user.role,
        'is_verified': user.is_verified,
        'phone_verified': user.phone_verified,
        'is_approved': user.is_approved,
        'created_at': user.created_at,
        'updated_at': user.updated_at
    }, status=status.HTTP_200_OK)


# Vistas de administración
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def pending_users(request):
    """Obtener usuarios pendientes de aprobación (solo admins)."""
    if not request.user.is_admin:
        return Response({
            'error': 'No tienes permisos para acceder a esta información.'
        }, status=status.HTTP_403_FORBIDDEN)
    
    pending_users = User.objects.filter(
        is_verified=True,
        is_approved=False
    ).order_by('-created_at')
    
    serializer = PendingUsersSerializer(pending_users, many=True)
    return Response(serializer.data, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def approve_user(request, user_id):
    """Aprobar usuario (solo admins)."""
    if not request.user.is_admin:
        return Response({
            'error': 'No tienes permisos para realizar esta acción.'
        }, status=status.HTTP_403_FORBIDDEN)
    
    try:
        user_to_approve = User.objects.get(id=user_id)
        
        if user_to_approve.is_approved:
            return Response({
                'error': 'El usuario ya está aprobado.'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        if not user_to_approve.is_verified:
            return Response({
                'error': 'El usuario debe verificar su email primero.'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        user_to_approve.approve_user(request.user)
        
        logger.info(f"Usuario {user_to_approve.username} aprobado por {request.user.username}")
        
        return Response({
            'message': 'Usuario aprobado exitosamente.'
        }, status=status.HTTP_200_OK)
        
    except User.DoesNotExist:
        return Response({
            'error': 'Usuario no encontrado.'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def reject_user(request, user_id):
    """Rechazar usuario (solo admins)."""
    if not request.user.is_admin:
        return Response({
            'error': 'No tienes permisos para realizar esta acción.'
        }, status=status.HTTP_403_FORBIDDEN)
    
    try:
        user_to_reject = User.objects.get(id=user_id)
        
        if user_to_reject.is_approved:
            return Response({
                'error': 'El usuario ya está aprobado.'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Desactivar cuenta del usuario
        user_to_reject.is_active = False
        user_to_reject.save()
        
        logger.info(f"Usuario {user_to_reject.username} rechazado por {request.user.username}")
        
        return Response({
            'message': 'Usuario rechazado exitosamente.'
        }, status=status.HTTP_200_OK)
        
    except User.DoesNotExist:
        return Response({
            'error': 'Usuario no encontrado.'
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def user_stats(request):
    """Obtener estadísticas de usuarios (solo admins)."""
    if not request.user.is_admin:
        return Response({
            'error': 'No tienes permisos para acceder a esta información.'
        }, status=status.HTTP_403_FORBIDDEN)
    
    stats = {
        'total_users': User.objects.count(),
        'verified_users': User.objects.filter(is_verified=True).count(),
        'approved_users': User.objects.filter(is_approved=True).count(),
        'pending_approval': User.objects.filter(
            is_verified=True,
            is_approved=False
        ).count(),
        'active_users': User.objects.filter(is_active=True).count(),
    }
    
    return Response(stats, status=status.HTTP_200_OK)
