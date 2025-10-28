#!/usr/bin/env python
import os
import sys
import django

# Configurar Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

from apps.users.models import User
import uuid

# Obtener todos los usuarios
users = User.objects.all()

print(f"Procesando {users.count()} usuarios...")

for user in users:
    # Generar un nuevo token único
    user.email_verification_token = uuid.uuid4()
    user.save()
    print(f"Usuario {user.username}: token actualizado")

print("¡Todos los tokens han sido actualizados!")
