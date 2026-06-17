import type { WorkerOutgoing } from '@benkhz/tailworker'
import TailworkerClass from '@benkhz/tailworker/worker?worker'

const worker = new TailworkerClass()

const globalSheet = Object.assign(document.createElement('style'), { id: 'tw-global' })
const documentSheet = Object.assign(document.createElement('style'), { id: 'tw-document' })
document.head.append(globalSheet, documentSheet)

const statusEl = document.getElementById('status')!
const globalBtn = document.getElementById('compile-global-btn') as HTMLButtonElement
const documentBtn = document.getElementById('compile-document-btn') as HTMLButtonElement

function setStatus(text: string) {
  statusEl.textContent = text
}

function setBusy(busy: boolean) {
  globalBtn.disabled = busy
  documentBtn.disabled = busy || !globalSheet.textContent
}

function collectClasses(): string[] {
  const classes = new Set<string>()
  for (const el of document.querySelectorAll('[class]')) {
    for (const c of el.classList) {
      classes.add(c)
    }
  }
  return Array.from(classes)
}

function getCustomCss(): string {
  let css = ''
  for (const sheet of document.querySelectorAll<HTMLStyleElement>('style[type="text/tailwindcss"]')) {
    css += sheet.textContent + '\n'
  }
  return css
}

worker.onmessage = (event: MessageEvent<WorkerOutgoing>) => {
  const msg = event.data

  if (msg.type === 'ready') {
    compileGlobal()
  } else if (msg.type === 'global-css') {
    globalSheet.textContent = msg.global
    documentSheet.textContent = msg.document
    setStatus('ready')
    setBusy(false)
  } else if (msg.type === 'document-css') {
    documentSheet.textContent = msg.document
    setStatus('ready')
    setBusy(false)
  } else if (msg.type === 'error') {
    console.error('[tailworker]', msg.message)
    setStatus(`error: ${msg.message}`)
    setBusy(false)
  }
}

function compileGlobal() {
  setBusy(true)
  setStatus('compiling global…')
  worker.postMessage({ type: 'compile', css: getCustomCss(), classes: collectClasses() })
}

function compileDocument() {
  setBusy(true)
  setStatus('compiling document…')
  worker.postMessage({ type: 'build', classes: collectClasses() })
}

globalBtn.addEventListener('click', compileGlobal)
documentBtn.addEventListener('click', compileDocument)

const input = document.getElementById('class-input') as HTMLInputElement
const addBtn = document.getElementById('add-btn') as HTMLButtonElement
const container = document.getElementById('dynamic-container') as HTMLDivElement

addBtn.addEventListener('click', () => {
  const classes = input.value.trim()
  if (!classes) return
  const el = document.createElement('span')
  el.className = `inline-block rounded px-3 py-1 text-sm ${classes}`
  el.textContent = classes
  container.appendChild(el)
  input.value = ''
})

input.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addBtn.click()
})
