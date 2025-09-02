const WAHA_BASE_URL = 'http://localhost:3001/api';

export interface WhatsAppSession {
  name: string;
  status: string;
  me?: any;
  engine?: any;
}

export interface WhatsAppMessage {
  chatId: string;
  text: string;
  session: string;
}

class WhatsAppService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = WAHA_BASE_URL;
  }

  private async makeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('WhatsApp API error:', error);
      throw error;
    }
  }

  // Obtener todas las sesiones
  async getSessions(): Promise<WhatsAppSession[]> {
    return this.makeRequest('/sessions');
  }

  // Obtener una sesión específica
  async getSession(name: string): Promise<WhatsAppSession> {
    return this.makeRequest(`/sessions/${name}`);
  }

  // Crear una nueva sesión
  async createSession(name: string): Promise<WhatsAppSession> {
    return this.makeRequest('/sessions', {
      method: 'POST',
      body: JSON.stringify({ name }),
    });
  }

  // Iniciar una sesión
  async startSession(name: string): Promise<WhatsAppSession> {
    return this.makeRequest(`/sessions/${name}`, {
      method: 'PUT',
      body: JSON.stringify({ name }),
    });
  }

  // Obtener el QR code
  async getQRCode(): Promise<string> {
    try {
      const response = await this.makeRequest('/screenshot');
      return response.data || '';
    } catch (error) {
      console.error('Error getting QR code:', error);
      return '';
    }
  }

  // Enviar un mensaje de texto
  async sendTextMessage(phone: string, message: string, session: string = 'default'): Promise<any> {
    const chatId = phone.replace('+', '') + '@c.us';
    
    return this.makeRequest('/sendText', {
      method: 'POST',
      body: JSON.stringify({
        chatId,
        text: message,
        session,
      }),
    });
  }

  // Formatear mensaje de pedido
  formatOrderMessage(order: any, customer: any): string {
    let message = `🛍️ *Nuevo Pedido Recibido*\n\n`;
    message += `*Cliente:* ${customer.name}\n`;
    message += `*Número de Pedido:* ${order.order_number}\n`;
    message += `*Total:* $${order.total_amount?.toFixed(2) || '0.00'}\n\n`;
    message += `*Productos:*\n`;

    if (order.items && order.items.length > 0) {
      order.items.forEach((item: any) => {
        const variant = item.variant;
        const product = variant?.product;
        const size = variant?.size?.name || 'N/A';
        const color = variant?.color?.name || 'N/A';
        message += `• ${product?.name || 'Producto'} - ${size} - ${color} x${item.quantity}\n`;
      });
    }

    message += `\n*Fecha:* ${new Date(order.created_at).toLocaleDateString('es-AR')}\n\n`;
    message += `¡Gracias por tu pedido! Te mantendremos informado sobre el estado de tu orden.\n\n`;
    message += `*Claudina - Ropa para Talles Especiales*`;

    return message;
  }

  // Formatear mensaje de actualización de estado
  formatStatusUpdateMessage(order: any, customer: any, status: string): string {
    const statusMessages: { [key: string]: string } = {
      'confirmed': '✅ Tu pedido ha sido *confirmado* y está siendo preparado.',
      'in_preparation': '👕 Tu pedido está *en preparación*.',
      'ready': '📦 Tu pedido está *listo* para ser enviado.',
      'delivered': '🎉 Tu pedido ha sido *entregado*. ¡Disfruta tu compra!',
      'cancelled': '❌ Tu pedido ha sido *cancelado*.',
    };

    const statusMessage = statusMessages[status] || `Estado actualizado: ${status}`;

    let message = `📋 *Actualización de Pedido*\n\n`;
    message += `*Pedido:* ${order.order_number}\n`;
    message += `*Cliente:* ${customer.name}\n\n`;
    message += `${statusMessage}\n\n`;
    message += `*Claudina - Ropa para Talles Especiales*`;

    return message;
  }

  // Enviar notificación de pedido
  async sendOrderNotification(order: any, customer: any): Promise<any> {
    const message = this.formatOrderMessage(order, customer);
    return this.sendTextMessage(customer.phone, message);
  }

  // Enviar actualización de estado
  async sendStatusUpdate(order: any, customer: any, status: string): Promise<any> {
    const message = this.formatStatusUpdateMessage(order, customer, status);
    return this.sendTextMessage(customer.phone, message);
  }
}

export const whatsappService = new WhatsAppService();
