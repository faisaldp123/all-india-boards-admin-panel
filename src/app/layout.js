import "./globals.css";

export const metadata = {
  title: "All India Boards Admin",
  description: "Admin console for managing the All India Boards store.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
