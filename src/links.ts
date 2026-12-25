/**
 * O link tira a pessoa do site? Só `http(s)` de outra origem. É a única decisão
 * sobre isso: vale para todo link que passa por `components/Link.astro`.
 */
export function ehExterno(endereco: string, site: URL): boolean {
  const { protocol, origin } = new URL(endereco, site);
  return (protocol === 'http:' || protocol === 'https:') && origin !== site.origin;
}
