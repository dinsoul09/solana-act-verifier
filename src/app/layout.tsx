import type { Metadata } from 'next';
import './globals.css';
import { AppWalletProvider } from '@/context/WalletContextProvider';

export const metadata: Metadata = {
  title: 'BuildTrust | Фиксация строительных актов в Solana',
  description: 'Криптографическая верификация и доказательство выполнения строительных работ в Solana',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru">
      <body className="antialiased">
        <AppWalletProvider>{children}</AppWalletProvider>
      </body>
    </html>
  );
}
