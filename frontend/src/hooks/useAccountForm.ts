import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm, type DefaultValues, type FieldValues, type Path } from 'react-hook-form'
import type { z } from 'zod'
import { ApiError } from '../services/http'

/** A form with our checks in the browser that can also show the errors the server sends per field. */
export function useAccountForm<Values extends FieldValues>(schema: z.ZodType<Values, Values>, defaultValues: DefaultValues<Values>, send: (values: Values) => Promise<unknown>) {
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues, mode: 'onTouched' })
  const [problem, setProblem] = useState('')

  const submit = form.handleSubmit(async (values) => {
    setProblem('')
    try {
      await send(values)
    } catch (error) {
      const fields = error instanceof ApiError ? Object.entries(error.fields).filter(([name]) => name in values) : []
      fields.forEach(([name, messages], index) => form.setError(name as Path<Values>, { message: messages[0] }, { shouldFocus: index === 0 }))
      if (fields.length === 0) setProblem(error instanceof Error ? error.message : 'Something went wrong. Please try again.')
    }
  })

  return {
    submit,
    problem,
    isSending: form.formState.isSubmitting,
    /** Everything a TextField needs for one field. */
    field: (name: Path<Values>) => ({ ...form.register(name), error: form.formState.errors[name]?.message as string | undefined }),
  }
}
