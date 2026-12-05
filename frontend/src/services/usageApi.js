export async function getUsage(signal) {
  const response = await fetch('/api/usage', { signal });
  if (!response.ok) throw new Error(`Usage API returned ${response.status}.`);
  const payload = await response.json();
  if (!Array.isArray(payload)) throw new Error('Usage API returned an unexpected response.');
  return payload;
}
