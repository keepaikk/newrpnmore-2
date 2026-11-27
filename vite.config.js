import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173,
    watch: {
      usePolling: true,
    },
    proxy: {
      '/api': 'http://localhost:3000',
      '/admin': 'http://localhost:3000',
      '/uploads': 'http://localhost:3000',
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        'ai-agents-automation': resolve(__dirname, 'ai-agents-automation.html'),
        'social-media-automation': resolve(__dirname, 'social-media-automation.html'),
        'private-ai': resolve(__dirname, 'private-ai.html'),
        'ai-integrations': resolve(__dirname, 'ai-integrations.html'),
        'ai-solutions': resolve(__dirname, 'ai-solutions.html'),
        'case-studies/critical-eye': resolve(__dirname, 'case-studies/critical-eye.html'),
        'ai-pricing': resolve(__dirname, 'ai-pricing.html'),
        'book-ai-consultation': resolve(__dirname, 'book-ai-consultation.html'),
        cars: resolve(__dirname, 'cars.html'),
        'real-estate': resolve(__dirname, 'real-estate.html'),
        'wealth-assets': resolve(__dirname, 'wealth-assets.html'),
        'digital-services': resolve(__dirname, 'digital-services.html'),
        blog: resolve(__dirname, 'blog.html'),
        about: resolve(__dirname, 'about.html'),
        contact: resolve(__dirname, 'contact.html'),
        books: resolve(__dirname, 'books.html'),
        'our-works': resolve(__dirname, 'our-works.html'),
        'signup-ghana': resolve(__dirname, 'signup-ghana.html'),
      },
    },
  },
});
