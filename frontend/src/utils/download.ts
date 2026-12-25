import api from '@/services/api';

/**
 * Downloads a file from an authenticated API endpoint (JWT is attached by the
 * api interceptor) and saves it in the browser.
 */
export const downloadFile = async (url: string, filename: string, params?: Record<string, unknown>) => {
  const blob = (await api.get(url, { params, responseType: 'blob' })) as unknown as Blob;
  const href = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(href);
};

export const todayStamp = () => new Date().toISOString().slice(0, 10);
