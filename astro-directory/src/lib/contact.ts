/** "(08) 9949 9750" -> "tel:0899499750" */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** "https://www.website.com.au/" -> "website.com.au" */
export function displayUrl(url: string): string {
  const { hostname, pathname } = new URL(url);
  const path = pathname === "/" ? "" : pathname.replace(/\/$/, "");
  return `${hostname.replace(/^www\./, "")}${path}`;
}

/** Google Maps search link – no API key, nothing loaded until the visitor clicks. */
export function mapsHref(name: string, address: string): string {
  const query = encodeURIComponent(`${name}, ${address}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export interface PostalLocation {
  street?: string | undefined;
  suburb: string;
  state: string;
  postcode: string;
}

/** { street: "186 Marine Terrace", suburb: "Geraldton", … } -> "186 Marine Terrace, Geraldton WA 6530" */
export function formatAddress({ street, suburb, state, postcode }: PostalLocation): string {
  const locality = `${suburb} ${state} ${postcode}`;
  return street ? `${street}, ${locality}` : locality;
}

/**
 * Google Maps iframe URL for a place. With a Maps Embed API key this is Google's official,
 * supported embed; without one it falls back to the keyless embed (works, but undocumented).
 */
export function mapsEmbedSrc(query: string, apiKey?: string): string {
  const q = encodeURIComponent(query);
  return apiKey
    ? `https://www.google.com/maps/embed/v1/place?key=${encodeURIComponent(apiKey)}&q=${q}`
    : `https://www.google.com/maps?q=${q}&z=16&output=embed`;
}
