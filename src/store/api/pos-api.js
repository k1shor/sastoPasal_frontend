import { baseApi } from '@/store/api/base-api';

// Contract paths. The doubled "cart" in the seller cart paths is intentional:
// the backend router is mounted at /api/pos/cart and its routes start with /cart.
export const POS_PRODUCTS_PATH = '/pos/products';
export const POS_CART_PATH = '/pos/cart/cart';
export const POS_CART_ITEMS_PATH = '/pos/cart/cart/items';

function cartTags() {
  return [{ type: 'PosCart', id: 'CART' }];
}

export const posApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPosProducts: builder.query({
      // Response: { products, page, limit, total, totalPages }
      query: ({ keyword, category, brand, minPrice, maxPrice, page = 1, limit = 12 } = {}) => ({
        url: POS_PRODUCTS_PATH,
        params: {
          keyword: keyword || undefined,
          category: category || undefined,
          brand: brand || undefined,
          minPrice: minPrice === '' || minPrice == null ? undefined : minPrice,
          maxPrice: maxPrice === '' || maxPrice == null ? undefined : maxPrice,
          page,
          limit,
        },
      }),
      providesTags: [{ type: 'PosProduct', id: 'LIST' }],
    }),

    getPosCart: builder.query({
      query: () => ({ url: POS_CART_PATH }),
      providesTags: cartTags,
    }),

    addPosCartItem: builder.mutation({
      // Body: { productId, quantity }. Adding a product already in the cart
      // increments its quantity; the stored price snapshot is kept.
      query: (body) => ({ url: POS_CART_ITEMS_PATH, method: 'POST', body }),
      invalidatesTags: cartTags,
    }),

    updatePosCartItem: builder.mutation({
      // Body: { quantity }. Never refreshes the stored price snapshot.
      query: ({ productId, quantity }) => ({
        url: `${POS_CART_ITEMS_PATH}/${productId}`,
        method: 'PUT',
        body: { quantity },
      }),
      invalidatesTags: cartTags,
    }),

    removePosCartItem: builder.mutation({
      query: (productId) => ({
        url: `${POS_CART_ITEMS_PATH}/${productId}`,
        method: 'DELETE',
      }),
      invalidatesTags: cartTags,
    }),

    clearPosCart: builder.mutation({
      query: () => ({ url: POS_CART_PATH, method: 'DELETE' }),
      invalidatesTags: cartTags,
    }),
  }),
});

// ─────────────────────────────────────────────────────────────────────────────
// INTEGRATION SEAM — POS CHECKOUT
// There is no POS checkout/order endpoint yet. Do NOT call POST /orders: that
// endpoint belongs to the customer cart and would create the wrong order type.
// When the backend decides the POS order endpoint, replace the body of this
// function with the real call and keep the returned shape. Nothing else in the
// POS terminal needs to change.
// ─────────────────────────────────────────────────────────────────────────────
export async function submitPosOrder(payload) {
  const { items, total, paymentMethod, customerName, customerPhone, note } = payload;

  // A short wait so the submitting state is visible, like a real request.
  await new Promise((resolve) => setTimeout(resolve, 500));

  return {
    demo: true,
    orderNumber: `DEMO-${Date.now().toString().slice(-6)}`,
    items,
    total,
    paymentMethod,
    customerName: customerName || '',
    customerPhone: customerPhone || '',
    note: note || '',
    createdAt: new Date().toISOString(),
  };
}

export const {
  useGetPosProductsQuery,
  useGetPosCartQuery,
  useAddPosCartItemMutation,
  useUpdatePosCartItemMutation,
  useRemovePosCartItemMutation,
  useClearPosCartMutation,
} = posApi;
