type Edge<T> = { node: T };
type Money = { amount: string; currencyCode: string };
type Variant = {
  id: string;
  title: string;
  image: { url: string } | null;
  price: Money;
  availableForSale: boolean;
  selectedOptions: { name: string; value: string }[];
};
type Product = {
  id: string;
  title: string;
  variants: { edges: Edge<Variant>[] };
  media: { edges: Edge<{ mediaContentType: string; image?: { url: string }; sources?: unknown[] }>[] };
};
type Catalogue = { data: { products: { edges: Edge<Product>[] } } };
type CartLine = {
  id: string;
  quantity: number;
  merchandise: Variant & { product: { title: string } };
};
type CartInputLine = { id?: string; merchandiseId?: string; quantity: number };
type GraphRequest = {
  query: string;
  variables: { id?: string; cartId?: string; lines?: CartInputLine[]; lineIds?: string[]; input?: { lines: CartInputLine[] } };
};

const storagePrefix = 'clothingbrand-cart:';

export function readCart(id: string): CartLine[] {
  try {
    const value = JSON.parse(localStorage.getItem(storagePrefix + id) ?? '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

export function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(amount);
}

let installed = false;

export function installStorefront() {
  if (installed) return;
  installed = true;
  const network = window.fetch.bind(window);
  let catalogueRequest: Promise<Catalogue> | undefined;

  function catalogue() {
    catalogueRequest ??= network('/catalogue.json').then(async response => {
      if (!response.ok) throw new Error('The product catalogue could not load.');
      return response.json() as Promise<Catalogue>;
    }).catch(error => {
      catalogueRequest = undefined;
      throw error;
    });
    return catalogueRequest;
  }

  async function updateCart({ query, variables }: GraphRequest) {
    const operation = /\b(cartCreate|cartLinesAdd|cartLinesUpdate|cartLinesRemove)\s*\(/.exec(query)?.[1];
    const id = variables.id ?? variables.cartId ?? crypto.randomUUID();
    let lines = readCart(id);
    const additions = variables.input?.lines ?? variables.lines ?? [];
    if (operation === 'cartCreate' || operation === 'cartLinesAdd') {
      const { data } = await catalogue();
      lines = readCart(id);
      for (const input of additions) {
        const product = data.products.edges.find(({ node }) =>
          node.variants.edges.some(({ node: variant }) => variant.id === input.merchandiseId))?.node;
        const variant = product?.variants.edges.find(({ node }) => node.id === input.merchandiseId)?.node;
        if (!product || !variant?.availableForSale || !Number.isSafeInteger(input.quantity) || input.quantity < 1) continue;
        const existing = lines.find(line => line.merchandise.id === variant.id);
        if (existing) existing.quantity += input.quantity;
        else lines.push({
          id: crypto.randomUUID(),
          quantity: input.quantity,
          merchandise: { ...variant, product: { title: product.title } },
        });
      }
    } else if (operation === 'cartLinesUpdate') {
      for (const update of additions) {
        const line = lines.find(item => item.id === update.id);
        if (line && Number.isSafeInteger(update.quantity)) line.quantity = update.quantity;
      }
      lines = lines.filter(line => line.quantity > 0);
    } else if (operation === 'cartLinesRemove') {
      lines = lines.filter(line => !variables.lineIds?.includes(line.id));
    }
    if (operation) localStorage.setItem(storagePrefix + id, JSON.stringify(lines));
    const cart = {
      id,
      checkoutUrl: '/checkout/?cart=' + encodeURIComponent(id),
      lines: { edges: lines.map(node => ({ node })) },
    };
    return { data: operation ? { [operation]: { cart, userErrors: [] } } : { cart } };
  }

  window.fetch = async (input, init) => {
    const url = new URL(input instanceof Request ? input.url : input, window.location.href);
    if (url.origin !== window.location.origin) return network(input, init);
    if (url.pathname.startsWith('/showroom-catalogue')) {
      const result = await catalogue();
      const [, , , id, content] = url.pathname.split('/');
      if (!id) return Response.json(result);
      const product = result.data.products.edges.find(({ node }) => node.id.endsWith('/' + id))?.node;
      if (!product) return Response.json({ error: 'Product unavailable' }, { status: 404 });
      if (content === 'model') return Response.json({ models: product.media.edges.filter(({ node }) => node.sources).map(({ node }) => node) });
      return Response.json({ product });
    }
    if (/^\/api\/[^/]+\/graphql\.json$/.test(url.pathname) && init?.body) {
      return Response.json(await updateCart(JSON.parse(String(init.body))));
    }
    return network(input, init);
  };
}
