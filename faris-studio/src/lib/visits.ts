/**
 * Links shared as /?from=threads-2 are counted as /from/threads-2, so the list of pages also says which post somebody came from.
 * Everything else after the question mark is dropped: it is nobody's business.
 */
export function countedAddress(address: string) {
  const url = new URL(address), from = url.searchParams.get("from")?.toLowerCase() ?? "";
  if (/^[a-z0-9-]{1,40}$/.test(from)) url.pathname = `/from/${from}`;
  url.search = url.hash = "";
  return url.toString();
}
