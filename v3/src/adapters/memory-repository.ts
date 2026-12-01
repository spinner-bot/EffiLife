import type { Workspace } from '../domain/models'
import type { WorkspaceRepository } from '../application/ports'
import { prepareReplacement, type ImportCheckpoint, type WorkspaceReplacement } from '../application/workspace-replacement'
import { assertWorkspace } from '../domain/validation'

export class MemoryRepository implements WorkspaceRepository {
  private value: Workspace
  private previous: Workspace | null = null
  private beforeImport: ImportCheckpoint | null = null
  private queue: Promise<unknown> = Promise.resolve()
  constructor(initial: Workspace) { this.value = structuredClone(initial) }
  async read() { await this.queue; return structuredClone(this.value) }
  private enqueue<T>(write: () => T) {
    const operation = this.queue.then(write)
    this.queue = operation.catch(() => undefined)
    return operation
  }
  transact<T>(reducer: (current: Workspace) => { workspace: Workspace; result: T }): Promise<T> {
    return this.enqueue(() => {
      const current = structuredClone(this.value)
      const { workspace, result } = reducer(current)
      assertWorkspace(workspace)
      if (workspace !== current) {
        this.previous = structuredClone(this.value)
        this.value = structuredClone(workspace)
      }
      return result
    })
  }
  applyReplacement(change: WorkspaceReplacement) {
    return this.enqueue(() => {
      const next = prepareReplacement(change, this.value, this.previous, this.beforeImport)
      const workspace = structuredClone(next.workspace)
      if (next.beforeImport) this.beforeImport = next.beforeImport
      if (next.previous) this.previous = next.previous
      this.value = workspace
      return structuredClone(workspace)
    })
  }
  async readBackup() { await this.queue; return structuredClone(this.previous) }
  async hasImportCheckpoint() { await this.queue; return this.beforeImport !== null }
  async readImportCheckpoint() { await this.queue; return structuredClone(this.beforeImport) }
  close() {}
}

