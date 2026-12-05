import {productionOrigin} from '../seo.mjs';

export function GET() {
  return new Response('User-agent: *\nAllow: /\n\nSitemap: ' + productionOrigin + '/sitemap.xml\n', {
    headers: {'Content-Type': 'text/plain; charset=utf-8'},
  });
}
