import Database from 'better-sqlite3'
import { randomUUID } from 'crypto'
import type { CreateUserInput, GitUser, UpdateUserInput } from '@shared/types'
import { NotFoundError, ValidationError } from '../utils/errors'

function translateSqliteError(err: unknown): Error {
  if (err instanceof Error && (err as { code?: string }).code === 'SQLITE_CONSTRAINT_UNIQUE') {
    return new ValidationError('Este alias de host SSH ya lo está usando otro perfil.')
  }
  return err instanceof Error ? err : new Error(String(err))
}

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS git_users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    ssh_key_path TEXT NOT NULL,
    ssh_host_name TEXT NOT NULL,
    ssh_host_alias TEXT NOT NULL UNIQUE,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS app_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`

const ACTIVE_USER_KEY = 'active_user_id'

interface GitUserRow {
  id: string
  name: string
  email: string
  ssh_key_path: string
  ssh_host_name: string
  ssh_host_alias: string
  created_at: string
  updated_at: string
}

function toGitUser(row: GitUserRow): GitUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    sshKeyPath: row.ssh_key_path,
    sshHostName: row.ssh_host_name,
    sshHostAlias: row.ssh_host_alias,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  }
}

/**
 * Owns every SQL statement in the app. Nothing outside this class should
 * touch the database directly.
 */
export class DatabaseService {
  private readonly db: Database.Database

  constructor(dbPath: string) {
    this.db = new Database(dbPath)
    this.db.pragma('journal_mode = WAL')
    this.db.pragma('foreign_keys = ON')
    this.db.exec(SCHEMA)
  }

  getUsers(): GitUser[] {
    const rows = this.db
      .prepare<[], GitUserRow>('SELECT * FROM git_users ORDER BY created_at ASC')
      .all()
    return rows.map(toGitUser)
  }

  getUserById(id: string): GitUser | null {
    const row = this.db
      .prepare<[string], GitUserRow>('SELECT * FROM git_users WHERE id = ?')
      .get(id)
    return row ? toGitUser(row) : null
  }

  createUser(input: CreateUserInput): GitUser {
    const now = new Date().toISOString()
    const user: GitUser = {
      id: randomUUID(),
      ...input,
      createdAt: now,
      updatedAt: now
    }

    try {
      this.db
        .prepare(
          `INSERT INTO git_users (id, name, email, ssh_key_path, ssh_host_name, ssh_host_alias, created_at, updated_at)
           VALUES (@id, @name, @email, @sshKeyPath, @sshHostName, @sshHostAlias, @createdAt, @updatedAt)`
        )
        .run(user)
    } catch (err) {
      throw translateSqliteError(err)
    }

    return user
  }

  updateUser(id: string, updates: UpdateUserInput): GitUser {
    const existing = this.getUserById(id)
    if (!existing) throw new NotFoundError('el perfil', id)

    const merged: GitUser = {
      ...existing,
      ...updates,
      updatedAt: new Date().toISOString()
    }

    try {
      this.db
        .prepare(
          `UPDATE git_users
           SET name = @name, email = @email, ssh_key_path = @sshKeyPath,
               ssh_host_name = @sshHostName, ssh_host_alias = @sshHostAlias, updated_at = @updatedAt
           WHERE id = @id`
        )
        .run(merged)
    } catch (err) {
      throw translateSqliteError(err)
    }

    return merged
  }

  deleteUser(id: string): void {
    const result = this.db.prepare('DELETE FROM git_users WHERE id = ?').run(id)
    if (result.changes === 0) throw new NotFoundError('el perfil', id)

    if (this.getActiveUserId() === id) {
      this.db.prepare('DELETE FROM app_settings WHERE key = ?').run(ACTIVE_USER_KEY)
    }
  }

  getActiveUserId(): string | null {
    return this.getSetting(ACTIVE_USER_KEY)
  }

  setActiveUserId(id: string): void {
    this.setSetting(ACTIVE_USER_KEY, id)
  }

  getSetting(key: string): string | null {
    const row = this.db
      .prepare<[string], { value: string }>('SELECT value FROM app_settings WHERE key = ?')
      .get(key)
    return row?.value ?? null
  }

  setSetting(key: string, value: string): void {
    this.db
      .prepare(
        `INSERT INTO app_settings (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`
      )
      .run(key, value)
  }

  close(): void {
    this.db.close()
  }
}
