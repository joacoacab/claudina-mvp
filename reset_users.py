#!/usr/bin/env python
import os
import sys
import django

# Configurar Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

from django.db import connection

# Conectar a la base de datos
with connection.cursor() as cursor:
    # Eliminar todos los usuarios (excepto superuser si existe)
    cursor.execute("DELETE FROM users_user WHERE is_superuser = FALSE")
    print("Usuarios eliminados (excepto superuser)")
    
    # Verificar que no quedan usuarios
    cursor.execute("SELECT COUNT(*) FROM users_user")
    count = cursor.fetchone()[0]
    print(f"Usuarios restantes: {count}")

print("¡Reset completado!")
