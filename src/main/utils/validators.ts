import { z } from 'zod'

// SSH host aliases follow the same charset ssh_config accepts for a `Host` token.
const hostAliasPattern = /^[a-zA-Z0-9._-]+$/

export const createUserSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio'),
  email: z.string().trim().email('Correo electrónico inválido'),
  sshKeyPath: z.string().trim().min(1, 'La ruta de la key SSH es obligatoria'),
  sshHostName: z
    .string()
    .trim()
    .min(1, 'El host SSH es obligatorio')
    .regex(hostAliasPattern, 'El host solo puede contener letras, números, puntos y guiones'),
  sshHostAlias: z
    .string()
    .trim()
    .min(1, 'El alias del host SSH es obligatorio')
    .regex(
      hostAliasPattern,
      'El alias solo puede contener letras, números, puntos, guiones y guiones bajos'
    )
})

export const updateUserSchema = createUserSchema.partial()

export const idSchema = z.string().uuid()
