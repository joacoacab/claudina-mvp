from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils.translation import gettext_lazy as _
from django.core.mail import send_mail
from django.conf import settings
import uuid
import random
import string


class User(AbstractUser):
    """
    Modelo de usuario personalizado con roles para el sistema de ropa mayorista.
    """
    class Role(models.TextChoices):
        ADMIN = 'admin', _('Administrador')
        OPERATOR = 'operator', _('Operador')
    
    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.OPERATOR,
        verbose_name=_('Rol')
    )
    phone = models.CharField(
        max_length=20,
        blank=True,
        verbose_name=_('Teléfono')
    )
    is_active = models.BooleanField(
        default=False,  # Cambiado a False para requerir verificación
        verbose_name=_('Activo')
    )
    is_verified = models.BooleanField(
        default=False,
        verbose_name=_('Verificado')
    )
    email_verification_token = models.UUIDField(
        default=uuid.uuid4,
        unique=True,
        verbose_name=_('Token de verificación de email')
    )
    phone_verification_code = models.CharField(
        max_length=6,
        blank=True,
        null=True,
        verbose_name=_('Código de verificación de teléfono')
    )
    phone_verified = models.BooleanField(
        default=False,
        verbose_name=_('Teléfono verificado')
    )
    is_approved = models.BooleanField(
        default=False,
        verbose_name=_('Aprobado por admin')
    )
    approved_by = models.ForeignKey(
        'self',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='approved_users',
        verbose_name=_('Aprobado por')
    )
    approved_at = models.DateTimeField(
        null=True,
        blank=True,
        verbose_name=_('Fecha de aprobación')
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name=_('Fecha de creación')
    )
    updated_at = models.DateTimeField(
        auto_now=True,
        verbose_name=_('Fecha de actualización')
    )

    class Meta:
        verbose_name = _('Usuario')
        verbose_name_plural = _('Usuarios')
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.get_full_name()} ({self.get_role_display()})"

    @property
    def is_admin(self):
        return self.role == self.Role.ADMIN

    @property
    def is_operator(self):
        return self.role == self.Role.OPERATOR

    def generate_phone_verification_code(self):
        """Generar código de verificación de 6 dígitos para teléfono."""
        code = ''.join(random.choices(string.digits, k=6))
        self.phone_verification_code = code
        self.save()
        return code

    def send_email_verification(self):
        """Enviar email de verificación."""
        verification_url = f"{settings.FRONTEND_URL}/verify-email?token={self.email_verification_token}"
        
        subject = 'Verifica tu cuenta - Claudina'
        message = f"""
        Hola {self.get_full_name() or self.username},
        
        Gracias por registrarte en Claudina. Para activar tu cuenta, 
        haz clic en el siguiente enlace:
        
        {verification_url}
        
        Si no creaste esta cuenta, puedes ignorar este email.
        
        Saludos,
        Equipo Claudina
        """
        
        try:
            send_mail(
                subject=subject,
                message=message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[self.email],
                fail_silently=False
            )
            return True
        except Exception as e:
            print(f"Error enviando email de verificación: {e}")
            return False

    def verify_email(self, token):
        """Verificar email con token."""
        if str(self.email_verification_token) == str(token):
            self.is_verified = True
            self.is_active = True
            self.save()
            return True
        return False

    def verify_phone(self, code):
        """Verificar teléfono con código."""
        if self.phone_verification_code == code:
            self.phone_verified = True
            self.phone_verification_code = None
            self.save()
            return True
        return False

    def approve_user(self, approved_by_user):
        """Aprobar usuario por admin."""
        from django.utils import timezone
        
        self.is_approved = True
        self.approved_by = approved_by_user
        self.approved_at = timezone.now()
        self.is_active = True  # Activar cuenta al aprobar
        self.save()
        
        # Enviar notificación de aprobación
        self.send_approval_notification()
        
        return True

    def send_approval_notification(self):
        """Enviar notificación de aprobación de cuenta."""
        subject = 'Cuenta aprobada - Claudina'
        message = f"""
        Hola {self.get_full_name() or self.username},
        
        ¡Excelente noticia! Tu cuenta ha sido aprobada por nuestro equipo.
        
        Ahora puedes acceder a todas las funcionalidades de la plataforma:
        - Ver catálogo de productos
        - Realizar pedidos
        - Seguir el estado de tus compras
        
        Accede a: {settings.FRONTEND_URL}
        
        ¡Bienvenido a Claudina!
        
        Saludos,
        Equipo Claudina
        """
        
        try:
            send_mail(
                subject=subject,
                message=message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[self.email],
                fail_silently=False
            )
            return True
        except Exception as e:
            print(f"Error enviando notificación de aprobación: {e}")
            return False

    @property
    def can_login(self):
        """Verificar si el usuario puede hacer login."""
        return self.is_active and self.is_verified and self.is_approved 