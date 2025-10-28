#!/usr/bin/env python3
"""
Script para probar el carrito completo.
"""

import requests
import json

BASE_URL = "http://localhost:8000"

def test_cart_flow():
    """Prueba el flujo completo del carrito."""
    
    session = requests.Session()
    
    print("🛒 Probando el carrito completo...")
    print("=" * 50)
    
    # 1. Ver carrito vacío
    print("1. Ver carrito vacío...")
    response = session.get(f"{BASE_URL}/orders/cart/")
    if response.status_code == 200:
        print("   ✅ Carrito vacío funciona")
        if "Tu carrito está vacío" in response.text:
            print("   ✅ Mensaje de carrito vacío mostrado")
    else:
        print(f"   ❌ Error: {response.status_code}")
    
    # 2. Agregar producto al carrito
    print("\n2. Agregando producto al carrito...")
    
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
            'quantity': 2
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
    
    # 3. Ver carrito con productos
    print("\n3. Ver carrito con productos...")
    response = session.get(f"{BASE_URL}/orders/cart/")
    if response.status_code == 200:
        print("   ✅ Carrito con productos funciona")
        if "Mi Carrito" in response.text:
            print("   ✅ Título del carrito mostrado")
        if "Finalizar Compra" in response.text:
            print("   ✅ Botón de finalizar compra visible")
    else:
        print(f"   ❌ Error: {response.status_code}")
    
    # 4. Verificar badge del carrito
    print("\n4. Verificando badge del carrito...")
    response = session.get(f"{BASE_URL}/orders/cart/badge/")
    if response.status_code == 200:
        try:
            result = response.json()
            cart_count = result.get('count', 0)
            print(f"   📊 Items en carrito: {cart_count}")
        except:
            print("   ❌ Error al decodificar respuesta")
    else:
        print(f"   ❌ Error: {response.status_code}")
    
    print("\n" + "=" * 50)
    print("🎯 Prueba completada!")
    print("\n📋 URLs para probar manualmente:")
    print(f"   - Carrito: {BASE_URL}/orders/cart/")
    print(f"   - Productos: {BASE_URL}/productos/")
    print(f"   - Checkout: {BASE_URL}/orders/checkout/")

if __name__ == "__main__":
    test_cart_flow()
