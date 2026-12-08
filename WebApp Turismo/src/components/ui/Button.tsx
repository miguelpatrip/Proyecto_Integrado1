import type { ButtonHTMLAttributes } from "react";
import Link from "next/link";

// Variantes del componente «Button» (shadcn) de Figma
const VARIANTES = {
  verde: "bg-casablanca-green text-white",
  dorado: "bg-casablanca-gold text-casablanca-txt1",
  azul: "bg-casablanca-blue text-casablanca-bg",
  blanco: "bg-white text-[#0f172b] border border-casablanca-bg shadow-sm",
} as const;

const TAMANOS = { sm: "h-8 px-3", md: "h-9 px-4 py-2", lg: "h-10 px-6" } as const;

type Estilos = { variante?: keyof typeof VARIANTES; tamano?: keyof typeof TAMANOS; className?: string };

const base =
  "inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg text-sm font-medium transition-opacity disabled:cursor-not-allowed disabled:opacity-50";

function clases({ variante = "verde", tamano = "md", className = "" }: Estilos) {
  return `${base} ${VARIANTES[variante]} ${TAMANOS[tamano]} ${className}`;
}

export function Button({ variante, tamano, className, ...props }: Estilos & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={clases({ variante, tamano, className })} {...props} />;
}

export function ButtonLink({ variante, tamano, className, href, children }: Estilos & { href: string; children: React.ReactNode }) {
  return (
    <Link href={href} className={clases({ variante, tamano, className })}>
      {children}
    </Link>
  );
}
