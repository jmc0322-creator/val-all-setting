/**
 * Zod schemas, split per feature so each page only bundles what it uses.
 * Forms use these with React Hook Form; services re-validate before running
 * engines, so the same rules apply if inputs later arrive via an API route.
 */
export * from "./onboarding";
export * from "./pc";
export * from "./aim";
export * from "./community";
