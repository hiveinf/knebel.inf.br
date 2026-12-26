export async function withResponse(request, url, verify) {
  const response = await request(url, { redirect: 'manual', signal: AbortSignal.timeout(10_000) });
  try {
    return await verify(response);
  } finally {
    try {
      if (!response.bodyUsed) await response.body?.cancel();
    } catch {
      // A falha no descarte não deve substituir o resultado da verificação.
    }
  }
}
