
"use client";

import { useState } from "react";

export default function CartPage() {

    const [cartItems, setCartItems] = useState([
        {
            _id: "1",
            product_name: "Acer Aspire",
            product_price: 68000,
            product_image: "https://res.cloudinary.com/d5kobkj3/image/upload/sasto_pasal/product/mnmghfpikpuglzy1uigm",
            quantity: 1
        },
        {
            _id: "2",
            product_name: "Dell Inspiron",
            product_price: 75000,
            product_image: "https://res.cloudinary.com/d5kobkj3/image/upload/v1796865793/sasto_pasal/product/jqnvggzmjpy7tkakxgur.jpg",
            quantity: 2
        }

        
    ]);

    function updateQuantity(id, change) {
        setCartItems((previousItems) =>
            previousItems.map((item) =>
                item._id === id
                    ? {
                        ...item,
                        quantity: Math.max(1, item.quantity + change)
                    }
                    : item
            )
        );
    }

    function removeItem(id) {
        setCartItems((previousItems) =>
            previousItems.filter((item) => item._id !== id)
        );
    }

    const cartTotal = cartItems.reduce(
        (total, item) => total + item.product_price * item.quantity,
        0
    );


    


    return (
        <div className="max-w-6xl mx-auto px-6 py-12 w-full">
            <h1 className="text-3xl font-bold text-gray-800 mb-8">
                My Shopping Cart
            </h1>

            {cartItems.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-xl border border-gray-200">
                    <h2 className="text-2xl font-bold text-gray-800 mb-3">
                        Your Cart is Empty!
                    </h2>

                    <p className="text-gray-500 mb-6">
                        Looks like you haven't added any products to your cart yet.
                    </p>

                    <button
                        type="button"
                        onClick={() => window.location.href = "/products"}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition"
                    >
                        Continue Shopping
                    </button>
                </div>
            ) : (
            cartItems.map((item) => (
           < div
                key={item._id}
                className="bg-white border border-gray-200 rounded-xl p-6 mb-5 shadow-sm hover:shadow-md transition"
            >

                {item.product_image ? (
                    <img
                        src={item.product_image}
                        alt={item.product_name}
                        className="w-28 h-28 object-contain rounded-lg bg-gray-50 p-2"
                    />
                ) : (
                    <div className="w-28 h-28 flex items-center justify-center bg-gray-100 rounded-lg text-gray-400 text-sm text-center">
                        No image available
                    </div>
                )}

                <h3 className="text-lg font-bold text-gray-800 mb-2">
                    {item.product_name}
                </h3>

                <p className="text-gray-600 mb-3">
                    Price: <span className="font-semibold text-gray-800">
                        Rs. {item.product_price.toLocaleString("en-IN")}
                    </span>
                </p>

                <div className="flex items-center gap-3 mb-4">
                    <span className="text-gray-600">Quantity:</span>

                    <div className="flex items-center border border-gray-300 rounded-md">
                        <button
                            type="button"
                            onClick={() => updateQuantity(item._id, -1)}
                            className="px-3 py-1 hover:bg-gray-100 text-lg"
                        >
                            -
                        </button>

                        <span className="px-4 py-1 font-semibold">
                            {item.quantity}
                        </span>

                        <button
                            type="button"
                            onClick={() => updateQuantity(item._id, 1)}
                            className="px-3 py-1 hover:bg-gray-100 text-lg"
                        >
                            +
                        </button>
                    </div>
                </div>
    
                <p className="text-gray-700 font-semibold mb-3">
                    Subtotal: Rs. {(item.product_price * item.quantity).toLocaleString("en-IN")}
                </p>

                <button
                    type="button"
                    onClick={() => removeItem(item._id)}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md font-medium text-sm transition"
                >
                    Remove
                </button>

            </div>
            ))
            )}

            <div className="bg-gray-50 border border-gray-200 rounded-xl p-6 mt-8 shadow-sm">
                <h2 className="text-xl font-bold text-gray-800 mb-4">
                    Cart Summary
                </h2>

                <div className="flex justify-between items-center">
                    <span className="text-gray-600 font-medium">
                        Total Amount:
                    </span>

                    <span className="text-2xl font-bold text-blue-700">
                        Rs. {cartTotal.toLocaleString("en-IN")}
                    </span>
                </div>
            </div>

            <button
                type="button"
                onClick={() => window.location.href = "/checkout"}
                className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold text-lg transition"
            >
                Proceed to Checkout
            </button>

        </div>
    );
}
