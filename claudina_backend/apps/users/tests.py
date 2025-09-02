from django.test import TestCase
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework.test import APITestCase
from rest_framework import status

User = get_user_model()


class UserModelTest(TestCase):
    """Tests para el modelo User."""
    
    def setUp(self):
        self.user_data = {
            'username': 'testuser',
            'email': 'test@example.com',
            'first_name': 'Test',
            'last_name': 'User',
            'password': 'testpass123',
            'role': User.Role.OPERATOR,
            'phone': '1234567890'
        }
    
    def test_create_user(self):
        """Test crear un usuario."""
        user = User.objects.create_user(**self.user_data)
        self.assertEqual(user.username, 'testuser')
        self.assertEqual(user.role, User.Role.OPERATOR)
        self.assertTrue(user.is_active)
    
    def test_create_superuser(self):
        """Test crear un superusuario."""
        user = User.objects.create_superuser(
            username='admin',
            email='admin@example.com',
            password='adminpass123'
        )
        self.assertTrue(user.is_superuser)
        self.assertTrue(user.is_staff)
    
    def test_user_str_representation(self):
        """Test la representación string del usuario."""
        user = User.objects.create_user(**self.user_data)
        expected = f"Test User (Operador)"
        self.assertEqual(str(user), expected)
    
    def test_user_properties(self):
        """Test las propiedades del usuario."""
        user = User.objects.create_user(**self.user_data)
        self.assertTrue(user.is_operator)
        self.assertFalse(user.is_admin)
        
        # Cambiar a admin
        user.role = User.Role.ADMIN
        user.save()
        self.assertTrue(user.is_admin)
        self.assertFalse(user.is_operator)


class UserAPITest(APITestCase):
    """Tests para la API de usuarios."""
    
    def setUp(self):
        self.admin_user = User.objects.create_superuser(
            username='admin',
            email='admin@example.com',
            password='adminpass123'
        )
        self.client.force_authenticate(user=self.admin_user)
    
    def test_list_users(self):
        """Test listar usuarios."""
        User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='testpass123'
        )
        
        url = reverse('api:user-list')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 2)  # admin + testuser
    
    def test_create_user(self):
        """Test crear un usuario."""
        url = reverse('api:user-list')
        data = {
            'username': 'newuser',
            'email': 'new@example.com',
            'first_name': 'New',
            'last_name': 'User',
            'password': 'newpass123',
            'role': User.Role.OPERATOR,
            'phone': '9876543210'
        }
        
        response = self.client.post(url, data)
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(User.objects.count(), 2)
        
        user = User.objects.get(username='newuser')
        self.assertEqual(user.role, User.Role.OPERATOR) 