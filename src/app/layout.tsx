import "./globals.css";
import Navbar from "../components/layout/Navbar";

export const metadata = {
  title: "Face Recognition Web",
  description: "Next.js Demo App",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900">
        <Navbar />
        <main className="pt-20">{children}</main>
      </body>
    </html>
  );
}
