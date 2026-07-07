import { z } from 'zod'

// Must be a real resolvable hostname — used as-is for ssh_config's HostName.
const hostNamePattern = /^[a-zA-Z0-9._-]+$/

export const createUserSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio'),
  email: z.string().trim().email('Correo electrónico inválido'),
  sshKeyPath: z.string().trim().min(1, 'La ruta de la key SSH es obligatoria'),
  sshHostName: z
    .string()
    .trim()
    .min(1, 'El host SSH es obligatorio')
    .regex(hostNamePattern, 'El host solo puede contener letras, números, puntos y guiones'),
  sshHostAlias: z
    .string()
    .trim()
    .min(1, 'El alias del host SSH es obligatorio')
    .regex(
      /^\S+$/,
      'El alias no puede contener espacios (ssh_config trata un espacio como separador de varios hosts)'
    )
})

export const updateUserSchema = createUserSchema.partial()
