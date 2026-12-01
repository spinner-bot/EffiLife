import { requireCondition } from '../domain/errors'
import type { Workspace } from '../domain/models'
import { assertWorkspace, isObject } from '../domain/validation'

export interface ImportCheckpoint { id: string; savedAt: string; workspace: Workspace }
export interface CheckpointReview { id: string; currentRevision: number | null }
export type WorkspaceReplacement =
  | { kind: 'import'; workspace: Workspace; id: string; savedAt: string }
  | { kind: 'previous' }
  | { kind: 'before-import'; review: CheckpointReview }

export function checkedCheckpoint(value: unknown): ImportCheckpoint {
  requireCondition(isObject(value) && typeof value.id === 'string' && !!value.id &&
    typeof value.savedAt === 'string' && Number.isFinite(Date.parse(value.savedAt)), 'storage.invalidWorkspace')
  assertWorkspace(value.workspace)
  return { id: value.id, savedAt: value.savedAt, workspace: value.workspace }
}

function usableWorkspace(value: unknown) {
  if (value === undefined) return undefined
  try { assertWorkspace(value); return value } catch { return undefined }
}

/** Resolve all three snapshots inside the repository's write transaction. */
export function prepareReplacement(change: WorkspaceReplacement, primary: unknown, backup: unknown, checkpoint?: unknown) {
  const current = usableWorkspace(primary)
  const previous = usableWorkspace(backup)
  let incoming: Workspace
  let beforeImport: ImportCheckpoint | undefined
  if (change.kind === 'import') {
    assertWorkspace(change.workspace)
    incoming = change.workspace
    if (current) beforeImport = { workspace: current, id: change.id, savedAt: change.savedAt }
  } else if (change.kind === 'previous') {
    requireCondition(backup !== undefined && backup !== null, 'storage.noBackup')
    assertWorkspace(backup)
    incoming = backup
  } else {
    requireCondition(checkpoint, 'storage.checkpointChanged')
    const copy = checkedCheckpoint(checkpoint)
    requireCondition(copy.id === change.review.id && (current?.revision ?? null) === change.review.currentRevision, 'storage.checkpointChanged')
    incoming = copy.workspace
  }
  const revision = Math.max(incoming.revision, current?.revision ?? 0, previous?.revision ?? 0) + 1
  requireCondition(Number.isSafeInteger(revision), 'storage.invalidWorkspace')
  const workspace = { ...incoming, revision }
  return { workspace, previous: current, beforeImport }
}
