#!/usr/bin/env python
import os
import sys
import django

# Configurar Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'settings')
django.setup()

from django.db import connection
import uuid

# Conectar a la base de datos
with connection.cursor() as cursor:
    # Obtener todos los usuarios con tokens duplicados
    cursor.execute("""
        SELECT id, email_verification_token, COUNT(*) as count
        FROM users_user 
        WHERE email_verification_token IS NOT NULL
        GROUP BY email_verification_token 
        HAVING COUNT(*) > 1
    """)
    
    duplicates = cursor.fetchall()
    print(f"Encontrados {len(duplicates)} tokens duplicados")
    
    # Para cada token duplicado, actualizar todos menos uno
    for token, count in duplicates:
        print(f"Token {token} aparece {count} veces")
        
        # Obtener todos los IDs con este token
        cursor.execute("""
            SELECT id FROM users_user 
            WHERE email_verification_token = %s
        """, [token])
        
        user_ids = [row[0] for row in cursor.fetchall()]
        
        # Actualizar todos menos el primero con nuevos tokens
        for user_id in user_ids[1:]:  # Saltar el primero
            new_token = str(uuid.uuid4())
            cursor.execute("""
                UPDATE users_user 
                SET email_verification_token = %s 
                WHERE id = %s
            """, [new_token, user_id])
            print(f"Usuario {user_id}: token actualizado a {new_token}")

print("¡Tokens duplicados arreglados!")
