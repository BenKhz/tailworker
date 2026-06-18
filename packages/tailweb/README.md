# @benkhz/tailweb

Tailwind CSS v4 compilation in a Web Worker — off the main thread.

→ **[Full docs & live demo](https://benkhz.github.io/tailworker/)**

## Install

```sh
npm install @benkhz/tailweb
```

## Usage

### Vite app

Tailwind is resolved from your own dependencies. Use Vite's `?worker` import to run compilation off the main thread.

```ts
import type { WorkerIncoming, WorkerOutgoing } from '@benkhz/tailweb'
import TailworkerClass from '@benkhz/tailweb?worker'

const worker = new TailworkerClass()

worker.onmessage = (e: MessageEvent<WorkerOutgoing>) => {
  if (e.data.type === 'global-css') {
    globalSheet.textContent = e.data.global      // preflight + full theme, inject once
    documentSheet.textContent = e.data.document  // utilities for current classes
  }
}

worker.postMessage({ type: 'compile', css: '', classes: ['text-blue-500'] } satisfies WorkerIncoming)
```

### Standalone (no build tool)

Tailwind is bundled inside the worker — no additional dependencies needed.

```ts
const worker = new Worker(
  new URL('@benkhz/tailweb/bundled', import.meta.url),
  { type: 'module' },
)
```

## License

MIT
