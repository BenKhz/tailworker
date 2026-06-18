# @benkhz/tailworker

Tailwind CSS v4 compilation in a Web Worker — off the main thread.

→ **[Full docs & live demo](https://benkhz.github.io/tailworker/)**

## Install

```sh
npm install @benkhz/tailworker
```

## Usage

### Vite app

Tailwind is resolved from your own dependencies. Use Vite's `?worker` import to run compilation off the main thread.

```ts
import type { WorkerOutgoing } from '@benkhz/tailworker'
import TailworkerClass from '@benkhz/tailworker/worker?worker'

const worker = new TailworkerClass()

worker.onmessage = (e: MessageEvent<WorkerOutgoing>) => {
  if (e.data.type === 'global-css') {
    globalSheet.textContent = e.data.global   // preflight + full theme, inject once
    documentSheet.textContent = e.data.document
  } else if (e.data.type === 'document-css') {
    documentSheet.textContent = e.data.document // utilities only, update on class changes
  }
}

worker.postMessage({ type: 'compile', css: '', classes: ['text-blue-500'] })
```

### Standalone (no build tool)

Tailwind is bundled inside the worker — no additional dependencies needed.

```ts
const worker = new Worker(
  new URL('@benkhz/tailworker/dist/worker.js', import.meta.url),
  { type: 'module' },
)
```

## License

MIT
