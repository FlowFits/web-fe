const nextConfig = {
  // Izinkan dev server diakses lewat 127.0.0.1 maupun localhost.
  // Tanpa ini, Next.js memblokir resource HMR dan browser bisa menampilkan
  // error "Blocked cross-origin request to Next.js dev resource".
  allowedDevOrigins: ["127.0.0.1", "localhost"],
};

module.exports = nextConfig;
