// Demo accounts for the mock login. Shapes follow the backend User schema:
// role 0 = customer, 1 = seller (vendor), 2 = admin.
// Used only while NEXT_PUBLIC_API_URL is empty.
export const users = [
  {
    _id: '665f1c1a9b1e8a3f4c2d0001',
    username: 'Himalayan Mart',
    email: 'vendor@sastopasal.com',
    password: 'password123',
    role: 1,
    sellerStatus: 'approved',
    isVerified: true,
    phone: '',
    address: '',
  },
  {
    _id: '665f1c1a9b1e8a3f4c2d0002',
    username: 'SastoPasal Admin',
    email: 'admin@sastopasal.com',
    password: 'password123',
    role: 2,
    sellerStatus: 'none',
    isVerified: true,
    phone: '',
    address: '',
  },
];
