import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Sunflower — бронь",
  description: "Приложение гостя отеля: бронь и перенос заезда",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body>{children}</body>
    </html>
  );
}
