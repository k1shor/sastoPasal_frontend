// Mock seller cart for the POS terminal. Shape follows the backend contract:
// GET /pos/cart/cart returns items with a populated product and a virtual total.
// Cart lines keep the price snapshot taken when the product was added, exactly
// like the backend, so a later product price change does not rewrite a sale.
import { products } from '@/mocks/products';
import { users } from '@/mocks/users';

// Himalayan Mart is the seeded vendor account; POS only sees its own products.
export const POS_SELLER_ID = users[0]._id;

export const posCart = {
  _id: '665f1c1a9b1e8a3f4c2d9001',
  seller: POS_SELLER_ID,
  items: [], // { productId, quantity, price }
  createdAt: '2026-03-18T09:00:00Z',
  updatedAt: '2026-03-18T09:00:00Z',
};

export function touchPosCart() {
  posCart.updatedAt = new Date().toISOString();
}

export function resetPosCart() {
  posCart.items = [];
  touchPosCart();
}

// Reads the populated shopping-cart shape the terminal consumes.
export function posCartResponse() {
  const items = posCart.items.map((item) => {
    const product = products.find((entry) => entry._id === item.productId);

    return {
      product: product
        ? {
            _id: product._id,
            name: product.name,
            image: product.image || product.images?.[0] || '',
            stock: product.stock,
            price: product.price,
          }
        : {
            _id: item.productId,
            name: 'Unavailable product',
            image: '',
            stock: 0,
            price: item.price,
          },
      quantity: item.quantity,
      price: item.price,
    };
  });

  return {
    _id: posCart._id,
    seller: posCart.seller,
    items,
    total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    createdAt: posCart.createdAt,
    updatedAt: posCart.updatedAt,
  };
}
