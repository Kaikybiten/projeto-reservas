import "./globals.css";
import type { ReactNode } from "react";

export const metadata = {
    title: "Reserva de Salas",
    description: "Sistema de reservas de salas",
};

export default function RootLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="pt-BR">
            <body className="min-h-screen flex flex-col">{children}</body>
        </html>
    );
}
