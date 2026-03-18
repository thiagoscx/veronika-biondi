/** @type {import('next').NextConfig} */
const nextConfig = {
  // Necessário para o Docker multi-stage build (standalone output)
  output: "standalone",

  // better-sqlite3 é um módulo nativo — não bundlar, usar o Node.js do servidor
  serverExternalPackages: ["better-sqlite3"],

  // Garantir que o binário nativo seja incluído no standalone build
  outputFileTracingIncludes: {
    "/**": ["./node_modules/better-sqlite3/build/Release/better_sqlite3.node"],
  },
};

export default nextConfig;
