/**
 * Services layer: the only entry point UI code should use to run diagnoses
 * or read/write community data. Methods are async on purpose, so swapping
 * the local engines for an API route, Supabase or an LLM call later changes
 * only these files.
 *
 * Import from the specific module (e.g. "@/services/pc") in components so
 * each page bundles only its own engine and data.
 */
export { pcService } from "./pc";
export { aimService } from "./aim";
export { onboardingService } from "./onboarding";
export { communityService, filterPosts, matchesQuery, type QnaFilter } from "./community";
export type { RunOptions } from "./types";
