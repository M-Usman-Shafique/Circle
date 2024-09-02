import './globals.css';
import ClientLayout from "./clientLayout";

export const metadata = {
  title: "Circle",
  description: "Modern Social Media Application",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="flex">
      <ClientLayout>{children}</ClientLayout>
      </body>
    </html>
  );
}
