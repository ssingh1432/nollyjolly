/**
 * The visitor's address, only from the header the host is configured to overwrite (CLIENT_IP_HEADER).
 * Without that setting no header is trusted, because a visitor can send any value.
 */
export function clientAddress(headers: Headers) {
  const name = process.env.CLIENT_IP_HEADER;
  return (name && headers.get(name)?.split(',').at(-1)?.trim()) || null;
}
