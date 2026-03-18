/**
 * Marketizo logo mark — texto tipográfico fiel à identidade visual.
 * variant="dark"  → ponto vermelho + texto navy  (fundo claro)
 * variant="light" → ponto vermelho + texto branco (fundo escuro)
 */

interface LogoProps {
  variant?: "dark" | "light";
  className?: string;
}

export function Logo({ variant = "dark", className = "" }: LogoProps) {
  const textColor = variant === "dark" ? "#0C1232" : "#FFFFFF";

  return (
    <span
      className={`inline-flex items-baseline font-black tracking-tight select-none ${className}`}
      aria-label="Marketizo"
    >
      <span style={{ color: "#E80000" }}>.</span>
      <span style={{ color: textColor }}>marketiz</span>
      <span style={{ color: "#E80000" }}>o</span>
    </span>
  );
}
