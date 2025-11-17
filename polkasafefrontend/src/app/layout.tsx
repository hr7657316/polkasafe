import "~/styles/globals.css";

import { type Metadata } from "next";
import { Geist } from "next/font/google";

export const metadata: Metadata = {
  title: "PolkaSafe - Secure Messenger",
  keywords: [
    "secure messenger",
    "end-to-end encryption",
    "private messaging",
    "decentralized chat",
    "web3 messaging",
    "blockchain chat",
    "crypto messaging",
    "peer-to-peer messaging",
    "anonymous chat",
    "secure communication",
    "polkadot",
    "moonbeam",
    "polkasafe"],
  description: "Send anonymous and decentralized secure messages with end-to-end encryption through the Polkadot network",
  icons: [{ rel: "icon", url: "/logo-polkasafe.png" }],
};

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist-sans",
});

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geist.variable}`}>
      <body suppressHydrationWarning={true}>{children}</body>
    </html>
  );
}
