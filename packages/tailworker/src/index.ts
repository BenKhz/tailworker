export type WorkerIncoming =
  | { type: 'compile'; css: string; classes: string[] }
  | { type: 'build'; classes: string[] }

export type WorkerOutgoing =
  | { type: 'ready' }
  | { type: 'global-css'; global: string; document: string }
  | { type: 'document-css'; document: string }
  | { type: 'error'; message: string }
