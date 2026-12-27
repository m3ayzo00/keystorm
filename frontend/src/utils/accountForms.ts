import { z } from 'zod'

/** The same rules as the server, so mistakes show up while typing. The server always checks again. */
const email = z.string().trim().min(1, 'Enter your email address').pipe(z.email('This does not look like an email address'))

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password'),
})

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Use at least 2 characters').max(60, 'Use at most 60 characters'),
    email,
    password: z
      .string()
      .min(8, 'Use at least 8 characters')
      .max(72, 'Use at most 72 characters')
      .regex(/\p{L}/u, 'Use at least one letter')
      .regex(/\p{N}/u, 'Use at least one number'),
    password_confirmation: z.string().min(1, 'Type your password again'),
  })
  .refine((form) => form.password === form.password_confirmation, { path: ['password_confirmation'], message: 'The two passwords are not the same' })
