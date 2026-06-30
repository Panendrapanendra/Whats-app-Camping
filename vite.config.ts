import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    tailwindcss(),
  ],
  server: {
    watch: {
      // This tells React to completely ignore your backend folder!
      // Now it won't refresh the page when the backend processes images.
      ignored: ['**/autoreach-backend/**'] 
    }
  }
})