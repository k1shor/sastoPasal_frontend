import Link from "next/link";

export default function Footer() {
    return (
        <footer className="bg-gray-900 text-white px-8 py-10 mt-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">

                <div>
                    <h2 className="text-xl font-bold mb-3">
                        Sasto Pasal
                    </h2>
                    <p className="text-gray-400">
                        Your one-stop online shopping destination.
                    </p>
                </div>

                <div>
                    <h3 className="font-semibold mb-3">
                        Quick Links
                    </h3>
                    <div className="flex flex-col gap-2 text-gray-400">
                        <Link href="/" className="hover:text-white">Home</Link>
                        <Link href="/products" className="hover:text-white">Products</Link>
                        <Link href="/cart" className="hover:text-white">Cart</Link>
                        <Link href="/my-orders" className="hover:text-white">My Orders</Link>
                    </div>
                </div>

                <div>
                    <h3 className="font-semibold mb-3">
                        Contact
                    </h3>
                    <p className="text-gray-400">
                        Thank you for shopping with Sasto Pasal!
                    </p>
                </div>

            </div>

            <div className="border-t border-gray-700 mt-8 pt-5 text-center text-gray-400 text-sm">
                © {new Date().getFullYear()} Sasto Pasal. All rights reserved.
            </div>
        </footer>
    );
}