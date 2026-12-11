export const authSecret =
  process.env.NEXTAUTH_SECRET ||
  (process.env.NODE_ENV === 'development' ? 'dev-fallback-secret-change-in-production' : undefined);
