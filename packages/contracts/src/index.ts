/**
 * @starmagic/contracts — single source of truth for API request/response shapes.
 * Shared by the app (datasources `.parse()` these) and the api (Fastify route schemas).
 * Lift one feature's Zod DTOs here as each flow is built (see BUILD-PLAN-BY-FLOW.md).
 */
export * from './auth.dto';
