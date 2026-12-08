import Link from "next/link";

export default function Navbar() {
    return (
        <nav className="bg-blue-600 text-white px-8 py-4">
            <div className="flex flex-col sm:flex-row items-center justify-between">

                {/* Logo */}
                <Link href="/" className="text-2xl font-bold">
                    Sasto Pasal
                </Link>

                {/* Navigation Links */}
                <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6 mt-4 sm:mt-0">
                    <Link href="/" className="hover:text-gray-200">
                        Home
                    </Link>

                    <Link href="/products" className="hover:text-gray-200">
                        Products
                    </Link>

                    <Link href="/cart" className="hover:text-gray-200">
                        Cart
                    </Link>

                    <Link href="/my-orders" className="hover:text-gray-200">
                        My Orders
                    </Link>
                </div>

            </div>
        </nav>
    );
}