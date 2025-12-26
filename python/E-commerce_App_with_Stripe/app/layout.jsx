export const metadata = {
  title: "Stripe E-commerce App: Seamless Payment Integration",
  description: "Elevate your e-commerce business with Stripe integration for secure, global, and scalable payment solutions."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700;900&display=swap" rel="stylesheet" />
      </head>
      <body style={{ margin: 0, fontFamily: 'Inter' }}>{children}</body>
    </html>
  );
}