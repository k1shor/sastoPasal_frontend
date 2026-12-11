
import "./globals.css";
import Navbar from "./components/Navbar";

export const metadata = {
    title: "Sasto Pasal | Buy and Sell Online",
    description:
        "Sasto Pasal - A marketplace for buying and selling new and used products in Nepal."
};

export default function RootLayout({ children }) {
    return (
        <html lang="en" data-scroll-behavior="smooth">
            <body>
                <Navbar />

                <main className="site-main">
                    {children}
                </main>

                <footer className="site-footer">
                    <div className="container">
                        <p>
                            © {new Date().getFullYear()} Sasto Pasal.
                            Your marketplace for new and used products.
                        </p>
                    </div>
                </footer>
            </body>
        </html>
    );
}
