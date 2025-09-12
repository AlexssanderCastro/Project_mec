import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Carrega as variáveis de ambiente do .env na raiz do projeto
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],
    server: {
      // Usa a porta do .env ou 3000 como padrão
      port: Number(env.VITE_PORT) || 3000
    }
  }
})
