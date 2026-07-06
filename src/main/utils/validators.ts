import { z } from 'zod'

// SSH host aliases follow the same charset ssh_config accepts for a `Host` token.
const hostAliasPattern = /^[a-zA-Z0-9._-]+$/

export const createUserSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  email: z.string().trim().email('Invalid email'),
  sshKeyPath: z.string().trim().min(1, 'SSH key path is required'),
  sshHostName: z
    .string()
    .trim()
    .min(1, 'SSH host name is required')
    .regex(hostAliasPattern, 'Host name can only contain letters, numbers, dots and hyphens'),
  sshHostAlias: z
    .string()
    .trim()
    .min(1, 'SSH host alias is required')
    .regex(hostAliasPattern, 'Alias can only contain letters, numbers, dots, hyphens and underscores')
})

export const updateUserSchema = createUserSchema.partial()

export const idSchema = z.string().uuid()
