import { APP_CONFIG } from '@/config/app.config';
import type { Product } from '@/types';

export const isRemoteApiConfigured = Boolean(APP_CONFIG.apiBaseUrl);

export async function getCategories() {
  try {
    const response = await fetch(`${APP_CONFIG.apiBaseUrl}/api/v1/categorias`, {
      headers: {
        'Authorization': `Bearer ${APP_CONFIG.apiKey}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error('Error al conectar con la API');
    }

    return await response.json();

  } catch (error) {
    console.error('Error al cargar categorías:', error);
    return [];
  }
}
