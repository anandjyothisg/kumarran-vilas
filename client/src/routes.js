import { index, route } from '@react-router/dev/routes';
import { categories } from './data/categories.js';

export default [
  index('routes/home.jsx'),
  route('products', 'routes/products.jsx'),
  ...categories.map((c) => route(c.path.slice(1), 'routes/category.jsx', { id: `category-${c.key}` })),
  route('products/:slug', 'routes/product.jsx'),
  route('about', 'routes/about.jsx'),
  route('contact', 'routes/contact.jsx'),
  route('faq', 'routes/faq.jsx'),
  route('shipping', 'routes/shipping.jsx'),
  route('returns', 'routes/returns.jsx'),
  route('privacy', 'routes/privacy.jsx'),
  route('terms', 'routes/terms.jsx'),
  route('cart', 'routes/cart.jsx'),
  route('checkout', 'routes/checkout.jsx'),
  route('order/confirmed', 'routes/order-confirmed.jsx'),
  route('*', 'routes/not-found.jsx'),
];
