import { postHogConfig } from './posthog';
import { ENABLE_ANALYTICS } from './site';

// Static export. Never pass the environment object or a read key to the client.
export const POSTHOG = ENABLE_ANALYTICS
  ? postHogConfig(process.env.POSTHOG_PROJECT_TOKEN, process.env.POSTHOG_REGION)
  : null;
