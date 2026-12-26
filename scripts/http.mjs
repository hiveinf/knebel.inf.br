import { fileURLToPath } from 'node:url';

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

export function requireStatus(response, status) {
  if (response.status !== status) throw new Error(`HTTP ${response.status}, esperado ${status}`);
}

export function createChecker(request = fetch) {
  const errors = [];
  let checked = 0;

  async function check(url, verify) {
    checked++;
    try {
      await withResponse(request, url, verify);
    } catch (error) {
      errors.push(`${url} - ${error.message}`);
    }
  }

  return {
    check,
    errors,
    result: () => ({ checked, errors }),
  };
}

export async function runCheck(metaUrl, run, label = 'verificações') {
  if (fileURLToPath(metaUrl) !== process.argv[1]) return;
  const { checked, errors } = await run();
  console.log(`${checked} ${label}, ${errors.length} divergências.`);
  for (const message of errors) console.error(message);
  if (errors.length) process.exitCode = 1;
}
