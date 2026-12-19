import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://video.pituedigital.web.id',
  trailingSlash: 'never',
  build: {
    format: 'directory'
  }
});
