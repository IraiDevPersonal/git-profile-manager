export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export class NotFoundError extends AppError {
  constructor(entity: string, id: string) {
    super('NOT_FOUND', `${entity} with id "${id}" was not found`)
    this.name = 'NotFoundError'
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super('VALIDATION_ERROR', message)
    this.name = 'ValidationError'
  }
}

export class GitCommandError extends AppError {
  constructor(message: string) {
    super('GIT_COMMAND_ERROR', message)
    this.name = 'GitCommandError'
  }
}

export class SshConfigError extends AppError {
  constructor(message: string) {
    super('SSH_CONFIG_ERROR', message)
    this.name = 'SshConfigError'
  }
}
