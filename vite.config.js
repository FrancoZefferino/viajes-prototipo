// Configuración de Vite.
// Prepara la conexión con la API de transporte de París (PRIM, Île-de-France Mobilités):
// cuando pongas tu clave en el archivo .env (PRIM_API_KEY=...), la app podrá consultar
// /prim/... y Vite le agrega la clave sin que llegue nunca al navegador.
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxy = env.PRIM_API_KEY ? {
    '/prim': {
      target: 'https://prim.iledefrance-mobilites.fr/marketplace',
      changeOrigin: true,
      rewrite: p => p.replace(/^\/prim/, ''),
      headers: { apikey: env.PRIM_API_KEY },
    },
  } : {};
  return { server: { proxy } };
});
