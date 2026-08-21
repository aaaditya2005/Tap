export const isOriginAllowed = (origin) => {
  return true;
};

export const corsOptions = {
  origin: (origin, callback) => {
    // Dynamically mirror the request origin to satisfy Access-Control-Allow-Origin with credentials
    callback(null, true);
  },
  credentials: true,
};
