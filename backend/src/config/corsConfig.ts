const normalizeOrigin = (value: string): string | null => {
  const trimmed = value.trim();
  if (!trimmed || trimmed === "*") {
    return null;
  }

  try {
    return new URL(trimmed).origin;
  } catch {
    return null;
  }
};

const configuredOrigins = [
  process.env.CLIENT_URL,
  process.env.FRONTEND_URL,
  process.env.CORS_ORIGINS,
]
  .filter((value): value is string => Boolean(value))
  .flatMap((value) => value.split(","))
  .map(normalizeOrigin)
  .filter((origin): origin is string => Boolean(origin));

const developmentOrigins =
  process.env.NODE_ENV === "production"
    ? []
    : [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:3001",
      ];

export const allowedOrigins = Array.from(
  new Set([...configuredOrigins, ...developmentOrigins]),
);

if (process.env.NODE_ENV === "production" && allowedOrigins.length === 0) {
  throw new Error(
    "At least one valid origin must be configured via CLIENT_URL, FRONTEND_URL, or CORS_ORIGINS in production.",
  );
}

export const isAllowedOrigin = (origin?: string): boolean => {
  if (!origin) {
    return true;
  }

  const normalized = normalizeOrigin(origin);
  return normalized ? allowedOrigins.includes(normalized) : false;
};

export const corsOriginError = (): Error =>
  new Error(
    "Origin is not allowed by CORS. Configure CLIENT_URL/CORS_ORIGINS for this frontend origin.",
  );
