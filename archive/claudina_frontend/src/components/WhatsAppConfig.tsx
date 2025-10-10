'use client';

import { useState, useEffect } from 'react';
import { QrCode, MessageSquare, CheckCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { useToast } from '@/contexts/ToastContext';
import { whatsappService, WhatsAppSession } from '@/services/whatsapp';

export default function WhatsAppConfig() {
  const [qrCode, setQrCode] = useState<string>('');
  const [session, setSession] = useState<WhatsAppSession | null>(null);
  const [loading, setLoading] = useState(false);
  const [testPhone, setTestPhone] = useState('');
  const [testMessage, setTestMessage] = useState('Hola desde Claudina! 🛍️');
  const { showToast } = useToast();

  const startSession = async () => {
    try {
      setLoading(true);
      const sessionData = await whatsappService.startSession('default');
      setSession(sessionData);
      showToast('success', 'Sesión iniciada', 'Escanea el QR code con tu WhatsApp');
      await getQRCode();
    } catch (error: any) {
      showToast('error', 'Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const getQRCode = async () => {
    try {
      const qrData = await whatsappService.getQRCode();
      setQrCode(qrData);
    } catch (error: any) {
      showToast('error', 'Error', error.message);
    }
  };

  const getStatus = async () => {
    try {
      const sessionData = await whatsappService.getSession('default');
      setSession(sessionData);
    } catch (error: any) {
      console.error('Error getting session status:', error);
    }
  };

  const sendTestMessage = async () => {
    if (!testPhone) {
      showToast('error', 'Error', 'Ingresa un número de teléfono');
      return;
    }

    try {
      setLoading(true);
      await whatsappService.sendTextMessage(testPhone, testMessage);
      showToast('success', 'Mensaje enviado', 'El mensaje se envió correctamente');
    } catch (error: any) {
      showToast('error', 'Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getStatus();
  }, []);

  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <MessageSquare className="h-5 w-5 mr-2" />
          Configuración de WhatsApp
        </h2>

        {/* Estado de la sesión */}
        <div className="mb-6">
          <div className="flex items-center justify-between">
            <h3 className="font-medium text-gray-900">Estado de la sesión</h3>
            <button
              onClick={getStatus}
              className="btn btn-outline btn-sm flex items-center"
            >
              <RefreshCw className="h-4 w-4 mr-1" />
              Actualizar
            </button>
          </div>
          
          {session && (
            <div className="mt-2 p-3 rounded-lg bg-gray-50">
              {session.status === 'STARTED' ? (
                <div className="flex items-center text-green-600">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  <span>WhatsApp conectado</span>
                </div>
              ) : (
                <div className="flex items-center text-red-600">
                  <AlertCircle className="h-4 w-4 mr-2" />
                  <span>WhatsApp desconectado - Estado: {session.status}</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Iniciar sesión */}
        <div className="mb-6">
          <h3 className="font-medium text-gray-900 mb-3">Iniciar sesión</h3>
          <button
            onClick={startSession}
            disabled={loading}
            className="btn btn-primary flex items-center"
          >
            {loading ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Iniciando...
              </>
            ) : (
              <>
                <MessageSquare className="h-4 w-4 mr-2" />
                Iniciar sesión de WhatsApp
              </>
            )}
          </button>
        </div>

        {/* QR Code */}
        {qrCode && (
          <div className="mb-6">
            <h3 className="font-medium text-gray-900 mb-3 flex items-center">
              <QrCode className="h-4 w-4 mr-2" />
              Escanea el QR code
            </h3>
            <div className="p-4 bg-white border rounded-lg">
              <img 
                src={`data:image/png;base64,${qrCode}`} 
                alt="QR Code para WhatsApp"
                className="mx-auto"
              />
              <p className="text-sm text-gray-500 text-center mt-2">
                Abre WhatsApp en tu teléfono y escanea este código
              </p>
            </div>
          </div>
        )}

        {/* Enviar mensaje de prueba */}
        <div className="border-t pt-6">
          <h3 className="font-medium text-gray-900 mb-3">Enviar mensaje de prueba</h3>
          
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Número de teléfono
              </label>
              <input
                type="tel"
                value={testPhone}
                onChange={(e) => setTestPhone(e.target.value)}
                placeholder="+5491112345678"
                className="input w-full"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Mensaje
              </label>
              <textarea
                value={testMessage}
                onChange={(e) => setTestMessage(e.target.value)}
                rows={3}
                className="input w-full"
                placeholder="Mensaje de prueba..."
              />
            </div>
            
            <button
              onClick={sendTestMessage}
              disabled={loading || !testPhone}
              className="btn btn-secondary flex items-center"
            >
              {loading ? (
                <>
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                  Enviando...
                </>
              ) : (
                <>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Enviar mensaje de prueba
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
