"use client";
import { useState } from "react";

export default function CheckoutPage() {
    const [deliveryDetails, setDeliveryDetails] = useState({
        fullName: "",
        phone: "",
        address: "",
        city: ""
    });
    return (
        <div className="max-w-5xl mx-auto px-6 py-12 w-full">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
                Checkout
            </h1>
            
            <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm mb-8">
            <h2 className="section-heading">
                Delivery Information
            </h2>

            <form onSubmit={handlePlaceOrder}>
                <div>
                    <label>Full Name</label>
                    <input
                        type="text"
                        placeholder="Enter your full name"
                        value={deliveryDetails.fullName}
                        onChange={(event) =>
                            setDeliveryDetails({
                                ...deliveryDetails,
                                fullName: event.target.value
                            })
                        }
                        required
                    />
                </div>

                <div>
                    <label>Phone Number</label>
                    <input
                        type="tel"
                        placeholder="Enter your phone number"
                        value={deliveryDetails.phone}
                        onChange={(event) =>
                            setDeliveryDetails({
                                ...deliveryDetails,
                                phone: event.target.value
                            })
                        }
                        required
                    />
                </div>

                <div>
                    <label>Delivery Address</label>
                   <textarea
                        placeholder="Enter your complete delivery address"
                        value={deliveryDetails.address}
                        onChange={(event) =>
                            setDeliveryDetails({
                                ...deliveryDetails,
                                address: event.target.value
                            })
                        }
                        required
                    />
                </div>

                <div>
                    <label>City</label>
                    <input
                        type="text"
                        placeholder="Enter your city"
                        value={deliveryDetails.city}
                        onChange={(event) =>
                            setDeliveryDetails({
                                ...deliveryDetails,
                                city: event.target.value
                            })
                        }
                        required
                    />

                    
                </div>

                <div>
                    <h2 className="section-heading">
                        Payment Method
                    </h2>

                    <label>
                        <input
                            type="radio"
                            name="paymentMethod"
                            value="COD"
                            defaultChecked
                        />
                        Cash on Delivery (COD)
                    </label>
                </div>

                <div>
                    <h2>Order Summary</h2>

                    <p>Product: Samsung Galaxy Phone</p>
                    <p>Quantity: 1</p>
                    <p>Price: Rs. 25,000</p>

                    <hr />

                    <h3>Total: Rs. 25,000</h3>
                </div>

                <div>
                    <button type="submit">
                        Place Order
                    </button>
                </div>
            </form>
            </div>
        </div>
    );
    function handlePlaceOrder(event) {
        event.preventDefault();

        if (
            !deliveryDetails.fullName ||
            !deliveryDetails.phone ||
            !deliveryDetails.address ||
            !deliveryDetails.city
        ) {
            alert("Please fill in all delivery details.");
            return;
        }

        alert("Delivery details are valid!");
    }
}