export function GET() {
  const publisherId = import.meta.env.PUBLIC_ADSENSE_PUBLISHER_ID?.trim();
  const body = publisherId
    ? `google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`
    : '# Pituedigital Video: ID penayang Google AdSense belum dikonfigurasi.\n';
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}
