import type { Workspace } from '../domain/models'

import type { ImportCheckpoint, WorkspaceReplacement } from './workspace-replacement'

export interface WorkspaceRepository {
  read(): Promise<Workspace>
  transact<T>(reducer: (current: Workspace) => { workspace: Workspace; result: T }): Promise<T>
  applyReplacement(change: WorkspaceReplacement): Promise<Workspace>
  hasImportCheckpoint(): Promise<boolean>
  readImportCheckpoint(): Promise<ImportCheckpoint | null>
  readBackup(): Promise<Workspace | null>
  close(): void
}

export interface WorkspaceEvents {
  publish(): void
  subscribe(listener: () => void): () => void
  dispose(): void
}

