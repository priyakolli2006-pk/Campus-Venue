import { onRequest } from 'firebase-functions/v2/https';

/**
 * Phase 1 minimal health check endpoint.
 * Full MVC controllers, services, validators, and triggers will be connected in Phase 7.
 */
export const healthCheck = onRequest((_request, response) => {
  response.status(200).json({
    service: 'CampusSpace Backend',
    status: 'ok',
    phase: 1,
    timestamp: new Date().toISOString(),
  });
});
