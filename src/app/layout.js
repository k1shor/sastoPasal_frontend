import Link from "next/link";
import "./globals.css";
import Navbar from "./components/Navbar";

export const metadata = {
    title: "Sasto Pasal",
    description: "E-Commerce Marketplace"
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body>

                <main>
                    {children}
                </main>

            </body>
        </html>
    );
}
