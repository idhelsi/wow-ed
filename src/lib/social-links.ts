// Redes sociais da loja, cadastráveis no admin e exibidas no rodapé.
// Nenhum endereço padrão: sem cadastro (ou com URL inválida), o ícone
// simplesmente não aparece. Só URLs https válidas são aceitas.
export const SOCIAL_NETWORKS = [
  {key: 'instagram', label: 'Instagram'},
  {key: 'facebook', label: 'Facebook'},
  {key: 'x', label: 'X'},
  {key: 'youtube', label: 'YouTube'},
  {key: 'tiktok', label: 'TikTok'},
  {key: 'discord', label: 'Discord'},
  {key: 'twitch', label: 'Twitch'},
  {key: 'linkedin', label: 'LinkedIn'},
] as const;

export type SocialNetworkKey = (typeof SOCIAL_NETWORKS)[number]['key'];
export type SocialLinks = Partial<Record<SocialNetworkKey, string>>;

export function isValidHttpsUrl(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 500) return false;
  try {
    const url = new URL(trimmed);
    return url.protocol === 'https:' && Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}

// Normaliza qualquer entrada (JSON do banco, corpo da API) para apenas
// redes conhecidas com URL https válida. Vazio/inválido é descartado.
export function normalizeSocialLinks(input: unknown): SocialLinks {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return {};
  const source = input as Record<string, unknown>;
  const links: SocialLinks = {};
  for (const {key} of SOCIAL_NETWORKS) {
    const value = source[key];
    if (isValidHttpsUrl(value)) links[key] = value.trim();
  }
  return links;
}
