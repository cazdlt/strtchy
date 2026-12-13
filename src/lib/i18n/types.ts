export interface Messages {
	common: {
		back: string;
		cancel: string;
		save: string;
		delete: string;
		edit: string;
		create: string;
		close: string;
		loading: string;
		switchTheme: string;
		switchThemeTitle: string;
		switchLanguage: string;
		openMenu: string;
		closeMenu: string;
		bilateralShort: string;
		customBadge: string;
		builtInBadge: string;
	};
	nav: {
		routines: string;
		movements: string;
		integrations: string;
		history: string;
		profile: string;
		login: string;
		signUp: string;
		feedback: string;
		terms: string;
		privacy: string;
	};
	footer: {
		tagline: string;
	};
	errors: {
		notFoundTitle: string;
		notFoundBody: string;
		unexpectedTitle: string;
		unexpectedBody: string;
		backHome: string;
		referenceId: string;
	};
}

/**
 * Interpolates `{key}` placeholders in a message template.
 */
export function formatMessage(
	template: string,
	params: Record<string, string | number>
): string {
	return template.replace(/\{(\w+)\}/g, (_, key: string) =>
		key in params ? String(params[key]) : `{${key}}`
	);
}
