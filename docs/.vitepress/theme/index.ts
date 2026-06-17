import DefaultTheme from 'vitepress/theme'
import TailworkerDemo from '../components/TailworkerDemo.vue'
import type { Theme } from 'vitepress'

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('TailworkerDemo', TailworkerDemo)
  },
} satisfies Theme
