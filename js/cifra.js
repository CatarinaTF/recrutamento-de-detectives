// Cifra partilhada pelo browser e pelo script de geração (Node).
// As respostas nunca ficam no site: cada resposta certa é a chave que
// decifra o algarismo e as instruções do enigma seguinte.

const ITERACOES = 150000;
const enc = new TextEncoder();
const dec = new TextDecoder();

export function normalizar(texto) {
  return String(texto)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

const b64 = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes)));
const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

async function chave(resposta, salt) {
  const base = await crypto.subtle.importKey(
    'raw', enc.encode(normalizar(resposta)), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITERACOES, hash: 'SHA-256' },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

export async function cifrar(resposta, conteudo) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const k = await chave(resposta, salt);
  const ct = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv }, k, enc.encode(JSON.stringify(conteudo)));
  return { salt: b64(salt), iv: b64(iv), ct: b64(ct) };
}

// Devolve o conteúdo se a resposta estiver certa, ou null.
export async function decifrar(resposta, { salt, iv, ct }) {
  try {
    const k = await chave(resposta, unb64(salt));
    const pt = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: unb64(iv) }, k, unb64(ct));
    return JSON.parse(dec.decode(pt));
  } catch {
    return null;
  }
}
