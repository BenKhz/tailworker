import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'tailweb',
  description: 'Tailwind CSS v4 in a Web Worker',
  base: '/tailweb/', // remove this if you set a custom domain on GitHub Pages
  themeConfig: {
    nav: [
      { text: 'npm', link: 'https://www.npmjs.com/package/@benkhz/tailweb' },
      { text: 'GitHub', link: 'https://github.com/Benkhz/tailweb' },
    ],
    footer: {
      message: 'Released under the MIT License.',
    },
  },
})
