import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // GitHub Pages 项目站点挂在 /deep-sea-adventure/ 子路径下，资源需带此前缀
  base: '/deep-sea-adventure/',
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
    allowedHosts: true
  }
})
