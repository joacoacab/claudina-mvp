#!/usr/bin/env python3
"""
Script rápido para probar el frontend.
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def test_frontend():
    """Prueba el frontend completo."""
    
    session = requests.Session()
    
    print("🌐 Probando el frontend de Claudina...")
    print("=" * 50)
    
    # 1. Página principal
    print("1. Página principal...")
    response = session.get(f"{BASE_URL}/")
    if response.status_code == 200:
        print("   ✅ Página principal funciona")
    else:
        print(f"   ❌ Error: {response.status_code}")
    
    # 2. Catálogo de productos
    print("\n2. Catálogo de productos...")
    response = session.get(f"{BASE_URL}/productos/")
    if response.status_code == 200:
        print("   ✅ Catálogo funciona")
        if "Remera Básica" in response.text:
            print("   ✅ Productos mostrados")
        else:
            print("   ⚠️  No se ven productos")
    else:
        print(f"   ❌ Error: {response.status_code}")
    
    # 3. Detalle de producto
    print("\n3. Detalle de producto...")
    response = session.get(f"{BASE_URL}/productos/1/")
    if response.status_code == 200:
        print("   ✅ Detalle de producto funciona")
        if "Agregar al carrito" in response.text:
            print("   ✅ Botón de agregar al carrito visible")
        else:
            print("   ⚠️  No se ve botón de agregar al carrito")
    else:
        print(f"   ❌ Error: {response.status_code}")
    
    # 4. Agregar al carrito
    print("\n4. Agregar al carrito...")
    
    # Obtener CSRF token
    response = session.get(f"{BASE_URL}/productos/1/")
    csrf_token = None
    if response.status_code == 200:
        import re
        csrf_match = re.search(r'name="csrfmiddlewaretoken" value="([^"]+)"', response.text)
        if csrf_match:
            csrf_token = csrf_match.group(1)
    
    if csrf_token:
        cart_data = {
            'csrfmiddlewaretoken': csrf_token,
            'variant_id': 1,
            'quantity': 1
        }
        
        response = session.post(f"{BASE_URL}/cart/add/", data=cart_data)
        if response.status_code == 200:
            try:
                result = response.json()
                if result.get('success'):
                    print("   ✅ Producto agregado al carrito")
                else:
                    print(f"   ❌ Error: {result.get('message')}")
            except:
                print("   ❌ Error al procesar respuesta")
        else:
            print(f"   ❌ Error: {response.status_code}")
    else:
        print("   ❌ No se pudo obtener CSRF token")
    
    # 5. Checkout
    print("\n5. Checkout...")
    response = session.get(f"{BASE_URL}/orders/checkout/")
    if response.status_code == 200:
        print("   ✅ Checkout funciona")
        if "Finalizar Compra" in response.text:
            print("   ✅ Formulario de checkout visible")
        else:
            print("   ⚠️  No se ve formulario de checkout")
    elif response.status_code == 302:
        print("   ✅ Checkout redirige (carrito vacío)")
    else:
        print(f"   ❌ Error: {response.status_code}")
    
    print("\n" + "=" * 50)
    print("🎯 Prueba completada!")
    print("\n📋 URLs para probar manualmente:")
    print(f"   - Principal: {BASE_URL}/")
    print(f"   - Productos: {BASE_URL}/productos/")
    print(f"   - Detalle: {BASE_URL}/productos/1/")
    print(f"   - Checkout: {BASE_URL}/orders/checkout/")

if __name__ == "__main__":
    test_frontend()
