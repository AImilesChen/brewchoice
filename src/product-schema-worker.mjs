import approvedQuotes from './approved-quotes.mjs';
import {findMachine} from './catalog.mjs';
import {guidesById} from './product-guides.mjs';
import {productSnippetJson} from './product-market.mjs';

export default {
  async fetch(request, {ASSETS}) {
    const {pathname} = new URL(request.url);
    const id = pathname.match(/^\/machines\/([a-z0-9-]+)\/$/)?.[1];
    const item = id && Object.hasOwn(guidesById, id) && findMachine(id);
    if (!item || !['GET', 'HEAD'].includes(request.method)) return ASSETS.fetch(request);

    // Validators for the static file cannot account for changes at quote expiry.
    const headers = new Headers(request.headers);
    for (const name of ['if-none-match', 'if-modified-since', 'if-match', 'if-unmodified-since', 'range', 'if-range']) {
      headers.delete(name);
    }
    const asset = await ASSETS.fetch(new Request(request, {headers}));
    if (asset.status !== 200 || !asset.headers.get('content-type')?.startsWith('text/html')) return asset;

    const response = new Response(asset.body, asset);
    for (const name of ['etag', 'last-modified', 'content-length', 'accept-ranges']) {
      response.headers.delete(name);
    }
    response.headers.set('cache-control', 'no-store');
    response.headers.set('cdn-cache-control', 'no-store');
    if (request.method === 'HEAD') return response;

    const now = Date.now();
    return new HTMLRewriter().on('#product-structured-data', {
      element(tag) {
        const origin = tag.getAttribute('data-origin');
        if (origin) tag.setInnerContent(productSnippetJson(item, approvedQuotes, origin, now), {html: true});
      }
    }).transform(response);
  }
};
