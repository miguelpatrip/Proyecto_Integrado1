import type { Metadata, Viewport } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "Casablanca Tour | Descubre el valle",
  description: "Explora Casablanca, sus viñedos, costa y patrimonio.",
  applicationName: "Casablanca Tour",
  manifest: "/manifest.webmanifest",
};
export const viewport: Viewport = { themeColor: "#315b3b", width: "device-width", initialScale: 1 };
export default function RootLayout({children}:{children:React.ReactNode}) {
  return <html lang="es"><body>{children}</body></html>;
}