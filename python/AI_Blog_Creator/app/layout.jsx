export const metadata = {
  title: "AI Blog Creator: Effortless Blogging with AI Tools",
  description: "Discover how AI Blog Creator can help you generate high-quality, SEO-friendly blog content quickly and easily. Perfect for beginners and experts."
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