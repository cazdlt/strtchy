import { defineEnvVars } from '@sveltejs/kit/env';

export const variables = defineEnvVars({
	PUBLIC_SENTRY_DSN: { public: true, schema: (input) => input },
	PUBLIC_SENTRY_ENVIRONMENT: { public: true, schema: (input) => input },
	PUBLIC_SENTRY_TRACES_SAMPLE_RATE: { public: true, schema: (input) => input },
	PUBLIC_UMAMI_WEBSITE_ID: { public: true, schema: (input) => input },
	PUBLIC_UMAMI_SRC: { public: true, schema: (input) => input }
});
