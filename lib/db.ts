// Converte a resposta do Supabase em dados ou erro legível.
export async function ok<T>(
  p: PromiseLike<{ data: T | null; error: { message: string } | null }>
): Promise<T> {
  const { data, error } = await p
  if (error) throw new Error(error.message)
  return data as T
}

export function msgErro(e: unknown): string {
  return e instanceof Error ? e.message : 'Algo deu errado. Tente novamente.'
}
