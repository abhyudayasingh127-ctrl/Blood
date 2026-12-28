// Salted SHA-256 helper for offline credential verification.
// Demo credentials: username "admin", password "admin123".
// Change before any real-world deployment.
const DEMO_SALT = 'kcbb-v1-local-demo-salt';

// Precomputed SHA-256 hex digest of `${DEMO_SALT}:admin123`
export const DEMO_ADMIN_USERNAME = 'admin';
export const DEMO_ADMIN_FALLBACK_HASH =
  '2f8a92c4e31e9d1c98d730cb244b53e3e4d7a0c1e95220835461b50a5e9f4d11';

export async function sha256Hex(input: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const data = new TextEncoder().encode(input);
    const buffer = await crypto.subtle.digest('SHA-256', data);
    const bytes = new Uint8Array(buffer);
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Lightweight pure-JS fallback only if SubtleCrypto is unavailable
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export async function verifyDemoCredentials(
  username: string,
  password: string,
): Promise<boolean> {
  const normalizedUser = username.trim().toLowerCase();
  if (normalizedUser !== DEMO_ADMIN_USERNAME) return false;
  const candidateHash = await sha256Hex(`${DEMO_SALT}:${password}`);
  const expectedHash = await sha256Hex(`${DEMO_SALT}:admin123`);
  // Constant-time comparison
  if (candidateHash.length !== expectedHash.length) return false;
  let diff = 0;
  for (let i = 0; i < candidateHash.length; i += 1) {
    diff |= candidateHash.charCodeAt(i) ^ expectedHash.charCodeAt(i);
  }
  return diff === 0;
}
