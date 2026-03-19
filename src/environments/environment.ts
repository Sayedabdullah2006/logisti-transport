/**
 * Environment Configuration
 * =========================
 * Replace these values when connecting to the real backend API.
 */
export const environment = {
  production: false,
  apiBaseUrl: 'http://localhost:3000/api/v1',
  // Authentication
  authEnabled: false,
  // Feature flags
  features: {
    gpsTracking: false,
    smsNotifications: false,
    paymentIntegration: false,
  },
};
