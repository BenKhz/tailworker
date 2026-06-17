import * as tailwindcss from 'tailwindcss'
import indexCss from 'tailwindcss/index.css?raw'
import preflightCss from 'tailwindcss/preflight.css?raw'
import themeCss from 'tailwindcss/theme.css?raw'
import utilitiesCss from 'tailwindcss/utilities.css?raw'

import type { WorkerIncoming, WorkerOutgoing } from './index.js'
import { buildGlobalCss, splitDocument } from './compiler.js'

let documentCompiler: Awaited<ReturnType<typeof tailwindcss.compile>> | null = null

async function loadStylesheet(id: string, base: string) {
  if (id === 'tailwindcss') {
    return { path: 'virtual:tailwindcss/index.css', base, content: indexCss }
  }
  if (id === 'tailwindcss/preflight' || id === 'tailwindcss/preflight.css' || id === './preflight.css') {
    return { path: 'virtual:tailwindcss/preflight.css', base, content: preflightCss }
  }
  if (id === 'tailwindcss/theme' || id === 'tailwindcss/theme.css' || id === './theme.css') {
    return { path: 'virtual:tailwindcss/theme.css', base, content: themeCss }
  }
  if (id === 'tailwindcss/utilities' || id === 'tailwindcss/utilities.css' || id === './utilities.css') {
    return { path: 'virtual:tailwindcss/utilities.css', base, content: utilitiesCss }
  }
  throw new Error(`Cannot load "${id}" in the browser worker`)
}

async function loadModule(): Promise<never> {
  throw new Error('Plugins and config files are not supported in the browser worker')
}

async function createDocumentCompiler(userCss: string) {
  const css = `@layer theme, utilities;\n@import "tailwindcss/theme" layer(theme);\n@import "tailwindcss/utilities" layer(utilities);\n${userCss}`
  documentCompiler = await tailwindcss.compile(css, { base: '/', loadStylesheet, loadModule })
}

self.onmessage = async (event: MessageEvent<WorkerIncoming>) => {
  const msg = event.data

  try {
    if (msg.type === 'compile') {
      const global = buildGlobalCss(msg.css, themeCss, preflightCss)
      await createDocumentCompiler(msg.css)
      const document = splitDocument(documentCompiler!.build(msg.classes))
      self.postMessage({ type: 'global-css', global, document } satisfies WorkerOutgoing)
    } else if (msg.type === 'build') {
      if (!documentCompiler) return
      const document = splitDocument(documentCompiler.build(msg.classes))
      self.postMessage({ type: 'document-css', document } satisfies WorkerOutgoing)
    }
  } catch (err) {
    self.postMessage({ type: 'error', message: String(err) } satisfies WorkerOutgoing)
  }
}

self.postMessage({ type: 'ready' } satisfies WorkerOutgoing)
