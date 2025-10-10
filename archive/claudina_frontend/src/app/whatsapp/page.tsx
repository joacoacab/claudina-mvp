'use client';

import ProtectedRoute from '@/components/ProtectedRoute';
import WhatsAppConfig from '@/components/WhatsAppConfig';

export default function WhatsAppPage() {
  return (
    <ProtectedRoute>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">WhatsApp Business</h1>
        </div>

        {/* Configuración de WhatsApp */}
        <WhatsAppConfig />
      </div>
    </ProtectedRoute>
  );
}
