module.exports = {
  PORT: Number(process.env.PORT) || 3000,
  JWT_SECRET: process.env.JWT_SECRET || "dev-change-this-secret-in-production",
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || "admin@chnstore.com",
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || "admin1234",
};
