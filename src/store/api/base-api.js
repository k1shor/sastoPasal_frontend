import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { categories } from '@/mocks/categories';
import { orders } from '@/mocks/orders';
import { products } from '@/mocks/products';
import { users } from '@/mocks/users';
import { POS_SELLER_ID, posCart, posCartResponse, touchPosCart } from '@/mocks/pos';

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? '';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 24-char hex id so mocked records look like real MongoDB ObjectIds.
const objectId = () =>
  Math.floor(Date.now() / 1000)
    .toString(16)
    .padStart(8, '0') +
  Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

async function mockBaseQuery({ url, method = 'GET', params, body } = {}) {
  // Simulated network latency so loading states are actually visible. Cart
  // calls stay quick: a cashier taps +/- and expects an instant row update.
  await delay(String(url).startsWith('/pos/cart') ? 250 : 900);

  // POST /register. Mirrors the Express register controller: creates an
  // unverified user and reports that a verification email would be sent.
  if (url === '/register' && method === 'POST') {
    const username = String(body?.username ?? '').trim();
    const email = String(body?.email ?? '')
      .trim()
      .toLowerCase();

    if (users.some((entry) => entry.email.toLowerCase() === email)) {
      return { error: { status: 400, data: { error: 'Email already registered.' } } };
    }

    if (users.some((entry) => entry.username.toLowerCase() === username.toLowerCase())) {
      return { error: { status: 400, data: { error: 'Username already exists.' } } };
    }

    const created = {
      _id: objectId(),
      username,
      email,
      password: body?.password ?? '',
      role: 0,
      sellerStatus: 'none',
      isVerified: false,
      phone: '',
      address: '',
    };

    users.push(created);

    const createdResponse = { ...created };
    delete createdResponse.password;

    return {
      data: {
        message: 'User registered successfully.',
        user: createdResponse,
        emailSent: false,
        verificationToken: 'mock-verification-token',
      },
    };
  }

  // POST <LOGIN_PATH>. Mirrors the Express login controller, including its
  // { error } response shape for failures.
  if (url === '/login' && method === 'POST') {
    const email = String(body?.email ?? '')
      .trim()
      .toLowerCase();
    const user = users.find((entry) => entry.email.toLowerCase() === email);

    if (!user) {
      return { error: { status: 400, data: { error: 'Email not registered.' } } };
    }

    if (user.password !== body?.password) {
      return { error: { status: 401, data: { error: 'Incorrect password.' } } };
    }

    if (!user.isVerified) {
      return { error: { status: 400, data: { error: 'Please verify your email first.' } } };
    }

    const signedIn = { ...user };
    delete signedIn.password;

    return {
      data: {
        message: 'Login successful.',
        token: `mock-jwt.${user._id}.${Date.now()}`,
        user: signedIn,
      },
    };
  }

  // POST <FORGOT_PASSWORD_PATH>. UNVERIFIED: the real controller's body and
  // response are unknown; the UI only needs an accepted request.
  if (url === '/forgot-password' && method === 'POST') {
    const email = String(body?.email ?? '')
      .trim()
      .toLowerCase();

    if (!users.some((entry) => entry.email.toLowerCase() === email)) {
      return { error: { status: 404, data: { error: 'Email not registered.' } } };
    }

    return { data: { message: 'Password reset link sent to your email.' } };
  }

  // ── POS terminal ─────────────────────────────────────────────────────────
  // GET /pos/products — the seller's own available products, filtered and paged.
  if (url === '/pos/products' && method === 'GET') {
    const keyword = String(params?.keyword ?? '')
      .trim()
      .toLowerCase();
    const categoryId = params?.category ?? '';
    const brand = String(params?.brand ?? '')
      .trim()
      .toLowerCase();
    const minPrice =
      params?.minPrice === '' || params?.minPrice == null ? null : Number(params.minPrice);
    const maxPrice =
      params?.maxPrice === '' || params?.maxPrice == null ? null : Number(params.maxPrice);
    const page = Math.max(1, Number(params?.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(params?.limit) || 20));

    let rows = products.filter(
      (product) => product.seller === POS_SELLER_ID && product.isAvailable,
    );

    if (categoryId) rows = rows.filter((product) => product.category === categoryId);
    if (keyword) {
      rows = rows.filter((product) =>
        [product.name, product.brand, product.description].some((value) =>
          value?.toLowerCase().includes(keyword),
        ),
      );
    }
    if (brand) rows = rows.filter((product) => product.brand?.toLowerCase().includes(brand));
    if (minPrice != null && !Number.isNaN(minPrice)) {
      rows = rows.filter((product) => product.price >= minPrice);
    }
    if (maxPrice != null && !Number.isNaN(maxPrice)) {
      rows = rows.filter((product) => product.price <= maxPrice);
    }

    // POS responses populate the category as { name, slug }, not an ObjectId.
    const total = rows.length;
    const start = (page - 1) * limit;
    const data = rows.slice(start, start + limit).map((product) => {
      const match = categories.find((entry) => entry._id === product.category);
      return {
        ...product,
        category: match ? { name: match.name, slug: match.slug } : null,
      };
    });

    return {
      data: {
        products: data,
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  // GET /pos/cart/cart
  if (url === '/pos/cart/cart' && method === 'GET') {
    return { data: posCartResponse() };
  }

  // DELETE /pos/cart/cart — separate from removing a single line.
  if (url === '/pos/cart/cart' && method === 'DELETE') {
    posCart.items = [];
    touchPosCart();
    return { data: posCartResponse() };
  }

  // POST /pos/cart/cart/items
  if (url === '/pos/cart/cart/items' && method === 'POST') {
    const productId = body?.productId;
    const quantity = Number(body?.quantity ?? 1);
    const product = products.find((entry) => entry._id === productId);

    if (!product) {
      return { error: { status: 404, data: { error: 'Product not found.' } } };
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return {
        error: { status: 400, data: { error: 'Quantity must be a whole number of at least 1.' } },
      };
    }

    const line = posCart.items.find((item) => item.productId === productId);
    const nextQuantity = (line?.quantity ?? 0) + quantity;

    if (nextQuantity > product.stock) {
      return { error: { status: 400, data: { error: `Only ${product.stock} left in stock.` } } };
    }

    if (line) {
      line.quantity = nextQuantity;
    } else {
      posCart.items.push({ productId, quantity, price: product.price });
    }

    touchPosCart();
    return { data: posCartResponse() };
  }

  // PUT /pos/cart/cart/items/:productId
  if (url.startsWith('/pos/cart/cart/items/') && method === 'PUT') {
    const productId = url.split('/')[5];
    const quantity = Number(body?.quantity);
    const line = posCart.items.find((item) => item.productId === productId);

    if (!line) {
      return { error: { status: 404, data: { error: 'That product is not in the cart.' } } };
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
      return {
        error: { status: 400, data: { error: 'Quantity must be a whole number of at least 1.' } },
      };
    }

    const product = products.find((entry) => entry._id === productId);
    if (product && quantity > product.stock) {
      return { error: { status: 400, data: { error: `Only ${product.stock} left in stock.` } } };
    }

    // Price snapshot stays untouched, as the contract requires.
    line.quantity = quantity;
    touchPosCart();
    return { data: posCartResponse() };
  }

  // DELETE /pos/cart/cart/items/:productId
  if (url.startsWith('/pos/cart/cart/items/') && method === 'DELETE') {
    const productId = url.split('/')[5];
    const before = posCart.items.length;
    posCart.items = posCart.items.filter((item) => item.productId !== productId);

    if (posCart.items.length === before) {
      return { error: { status: 404, data: { error: 'That product is not in the cart.' } } };
    }

    touchPosCart();
    return { data: posCartResponse() };
  }

  if (url === '/categories' && method === 'POST') {
    const now = new Date().toISOString();
    const created = {
      _id: objectId(),
      name: (body?.name ?? '').trim(),
      slug: (body?.slug ?? '').trim().toLowerCase(),
      description: body?.description ?? '',
      image: body?.image ?? '',
      parent: body?.parent ?? null,
      isActive: body?.isActive ?? true,
      productCount: 0,
      createdAt: now,
      updatedAt: now,
    };

    categories.unshift(created);
    return { data: created };
  }

  // Single category: GET /categories/:id and PATCH /categories/:id
  if (url.startsWith('/categories/')) {
    const id = url.split('/')[2];
    const index = categories.findIndex((category) => category._id === id);
    if (index === -1) {
      return { error: { status: 404, data: { message: 'Category not found' } } };
    }

    if (method === 'GET') {
      // Copy so RTK Query's deep freeze never locks the in-memory mock records.
      return { data: { data: { ...categories[index] } } };
    }

    if (method === 'PATCH') {
      const changes = Object.fromEntries(
        Object.entries(body ?? {}).filter(([, value]) => value !== undefined),
      );
      const updated = {
        ...categories[index],
        ...changes,
        _id: categories[index]._id,
        productCount: categories[index].productCount,
        createdAt: categories[index].createdAt,
        updatedAt: new Date().toISOString(),
      };
      categories[index] = updated;
      return { data: updated };
    }

    return { error: { status: 405, data: { message: `Method not allowed: ${method}` } } };
  }

  if (url === '/categories') {
    // Copy so RTK Query's deep freeze never locks the in-memory mock records.
    return { data: { data: categories.map((category) => ({ ...category })) } };
  }

  if (url === '/orders') {
    // Copy so RTK Query's deep freeze never locks the in-memory mock records.
    // The API must populate items.product (name, image); the mock joins it here.
    return {
      data: {
        data: orders.map((order) => ({
          ...order,
          items: order.items.map((item) => {
            const product = products.find((entry) => entry._id === item.product);

            return {
              ...item,
              product: product
                ? { _id: product._id, name: product.name, image: product.image }
                : item.product,
            };
          }),
          shippingAddress: { ...order.shippingAddress },
        })),
      },
    };
  }

  if (url === '/products' && method === 'POST') {
    const now = new Date().toISOString();
    const created = {
      _id: objectId(),
      name: body?.name ?? '',
      description: body?.description ?? '',
      price: Number(body?.price) || 0,
      category: body?.category ?? '',
      brand: body?.brand ?? '',
      images: body?.images ?? [],
      image: body?.image || body?.images?.[0] || '',
      stock: Number(body?.stock) || 0,
      productType: body?.productType === 'used' ? 'used' : 'new',
      usedCondition: body?.usedCondition ?? '',
      productAge: body?.productAge ?? '',
      defects: body?.defects ?? '',
      seller: '665f1c1a9b1e8a3f4c2d0001',
      isAvailable: body?.isAvailable ?? true,
      createdAt: now,
      updatedAt: now,
    };

    products.unshift(created);
    return { data: created };
  }

  // Single product: GET /products/:id and PATCH /products/:id
  if (url.startsWith('/products/')) {
    const id = url.split('/')[2];
    const index = products.findIndex((product) => product._id === id);
    if (index === -1) {
      return { error: { status: 404, data: { message: 'Product not found' } } };
    }

    if (method === 'GET') {
      return { data: { data: products[index] } };
    }

    if (method === 'PATCH') {
      const changes = Object.fromEntries(
        Object.entries(body ?? {}).filter(([, value]) => value !== undefined),
      );
      const updated = {
        ...products[index],
        ...changes,
        _id: products[index]._id,
        seller: products[index].seller,
        createdAt: products[index].createdAt,
        updatedAt: new Date().toISOString(),
      };
      products[index] = updated;
      return { data: updated };
    }

    if (method === 'DELETE') {
      const [removed] = products.splice(index, 1);
      // A deleted product can no longer be sold, so drop it from any open till.
      if (posCart.items.some((item) => item.productId === removed._id)) {
        posCart.items = posCart.items.filter((item) => item.productId !== removed._id);
        touchPosCart();
      }
      return { data: { message: 'Product deleted.' } };
    }

    return { error: { status: 405, data: { message: `Method not allowed: ${method}` } } };
  }

  if (url === '/products') {
    const search = (params?.search ?? '').trim().toLowerCase();
    const productType = params?.productType;
    const limit = Number(params?.limit) || 8;

    let data = products;

    if (search) {
      data = data.filter((product) =>
        [product.name, product.brand, product.description].some((value) =>
          value?.toLowerCase().includes(search),
        ),
      );
    }

    if (productType) {
      data = data.filter((product) => product.productType === productType);
    }

    return {
      data: { data: data.slice(0, limit), total: data.length, page: 1, limit },
    };
  }

  return { error: { status: 404, data: { message: `Mock endpoint not found: ${url}` } } };
}

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: API_BASE_URL ? fetchBaseQuery({ baseUrl: API_BASE_URL }) : mockBaseQuery,
  tagTypes: ['Product', 'Category', 'Order', 'PosProduct', 'PosCart'],
  endpoints: () => ({}),
});
