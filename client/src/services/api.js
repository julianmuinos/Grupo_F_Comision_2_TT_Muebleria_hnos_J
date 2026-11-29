import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'hnosj_token';
export const USER_STORAGE_KEY = 'hnosj_user';
export const AUTH_UNAUTHORIZED_EVENT = 'auth:unauthorized';

/**
 * Instancia centralizada de Axios para comunicación con la API del Backend
 * - baseURL: apunta a VITE_API_URL (por defecto http://localhost:5000/api)
 * - timeout: 60000ms (60 segundos para tolerar arranques en frío de Render)
 * - headers: JSON por defecto
 */
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Limpia de forma segura el almacenamiento de sesión y el header Authorization por defecto.
 */
const clearStoredSession = () => {
  try {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  } catch {
    // Ignorar errores de acceso a localStorage
  }
  delete apiClient.defaults.headers.common.Authorization;
};

/**
 * Interceptor de peticiones: inyecta automáticamente Authorization: Bearer <token>
 * desde localStorage si existe sesión activa (evita fallos al recargar rutas protegidas).
 */
apiClient.interceptors.request.use(
  (config) => {
    try {
      const token = localStorage.getItem(TOKEN_STORAGE_KEY);
      if (token && !config.headers?.Authorization) {
        config.headers = config.headers || {};
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // Ignorar errores de acceso a localStorage
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Interceptor de respuestas: ante un 401 en rutas protegidas limpia la sesión
 * inválida de forma controlada y notifica a AuthContext, preservando el error
 * original para que cada vista muestre su mensaje correspondiente.
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = String(error?.config?.url || '');
    const isAuthCredentialRequest =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (status === 401 && !isAuthCredentialRequest) {
      let hadSession = false;
      try {
        hadSession = Boolean(
          localStorage.getItem(TOKEN_STORAGE_KEY) ||
            localStorage.getItem(USER_STORAGE_KEY)
        );
      } catch {
        hadSession = false;
      }

      clearStoredSession();

      if (hadSession && typeof window !== 'undefined') {
        window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT));
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
