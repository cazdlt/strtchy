import type { Locale } from '../config';

export interface AccountMessages {
	auth: {
		login: {
			metaTitle: string;
			heading: string;
			subtitle: string;
			registeredSuccess: string;
			resetSuccess: string;
			googleButton: string;
			googleConnecting: string;
			googleStartError: string;
			googleNetworkError: string;
			orDivider: string;
			missingError: string;
			credentialsError: string;
			invalidError: string;
			emailLabel: string;
			emailPlaceholder: string;
			passwordLabel: string;
			forgotPassword: string;
			submit: string;
			noAccount: string;
			createOne: string;
		};
		register: {
			metaTitle: string;
			heading: string;
			subtitle: string;
			successTitle: string;
			successBody: string;
			continueToSignIn: string;
			emailExistsError: string;
			usernameLabel: string;
			usernamePlaceholder: string;
			passwordHint: string;
			submit: string;
			hasAccount: string;
			signInLink: string;
		};
		legalConsent: {
			prefix: string;
			terms: string;
			and: string;
			privacy: string;
		};
		forgotPassword: {
			metaTitle: string;
			heading: string;
			subtitle: string;
			backToSignIn: string;
			missingError: string;
			submit: string;
			rememberPassword: string;
		};
		resetPassword: {
			metaTitle: string;
			heading: string;
			subtitle: string;
			invalidTokenError: string;
			requestNewLink: string;
			newPasswordLabel: string;
			confirmPasswordLabel: string;
			submit: string;
		};
	};
	profile: {
		metaTitle: string;
		defaultName: string;
		memberSince: string;
		signOut: string;
		stats: {
			routines: string;
			sessions: string;
			movements: string;
			totalTime: string;
		};
		details: {
			heading: string;
			displayNameLabel: string;
			displayNamePlaceholder: string;
			usernameLabel: string;
			usernamePlaceholder: string;
			save: string;
		};
		preferences: {
			heading: string;
			autoAdvance: string;
			audioEnabled: string;
			voiceEnabled: string;
			keepAwake: string;
			save: string;
		};
		password: {
			heading: string;
			description: string;
			changeButton: string;
			currentLabel: string;
			newLabel: string;
			confirmLabel: string;
			updateButton: string;
			cancelButton: string;
		};
		developer: {
			heading: string;
			subtitle: string;
			copied: string;
			copyToClipboard: string;
			currentKey: string;
			created: string;
			lastUsed: string;
			never: string;
			rotateButton: string;
			rotateWarning: string;
			rotateConfirm: string;
			cancelButton: string;
			emptyDescription: string;
			generateButton: string;
		};
		deleteAccount: {
			heading: string;
			title: string;
			description: string;
			deleteButton: string;
			warning: string;
			confirmLabel: string;
			confirmPlaceholder: string;
			passwordLabel: string;
			passwordPlaceholder: string;
			confirmButton: string;
			cancelButton: string;
		};
	};
	integrations: {
		metaTitle: string;
		metaDescription: string;
		hero: {
			heading: string;
			subtitle: string;
			manageKey: string;
			getKey: string;
			mcpSetup: string;
		};
		stats: {
			mcpTools: string;
			resources: string;
			prompt: string;
			endpoint: string;
		};
		mcp: {
			heading: string;
			subtitlePrefix: string;
			copiedUrl: string;
			copyEndpoint: string;
			copied: string;
			copy: string;
			clientNotes: {
				'claude-code': { label: string; filename: string; note: string };
				'claude-desktop': { label: string; filename: string; note: string };
				cursor: { label: string; filename: string; note: string };
				http: { label: string; filename: string; note: string };
			};
			authNotePrefix: string;
			authNoteOr: string;
			authNoteMiddle: string;
			authNoteSuffix: string;
			toolCategories: {
				movements: string;
				routines: string;
				practices: string;
			};
			resourcesHeading: string;
			resourceDescriptions: {
				movements: string;
				routines: string;
				stats: string;
			};
			promptHeading: string;
			promptBodyPart1: string;
			promptBodyRequired: string;
			promptBodyOptional: string;
			promptBodyAnd: string;
			promptBodyBeforeSaving: string;
		};
		workflow: {
			heading: string;
			subtitle: string;
			step1Title: string;
			step1Body: string;
			step2Title: string;
			step2Part1: string;
			step2Part2: string;
			step2Part3: string;
			step3Title: string;
			step3Part1: string;
			examplePromptHeading: string;
			copyPrompt: string;
			examplePromptText: string;
		};
		rest: {
			heading: string;
			subtitlePart1: string;
			subtitlePart2: string;
			tableEndpoint: string;
			tableMethods: string;
			tableAuth: string;
			tableDescription: string;
			endpointAuthBearerCookie: string;
			endpointAuthMcp: string;
			endpointDescriptions: {
				movements: string;
				movementById: string;
				routines: string;
				routineById: string;
				practices: string;
				practiceStats: string;
				mcp: string;
			};
			curlTitles: {
				listMovements: string;
				createRoutine: string;
				fetchStats: string;
			};
		};
		cta: {
			heading: string;
			loggedInPart1: string;
			loggedInPart2: string;
			loggedOutPart1: string;
			loggedOutPart2: string;
			openProfile: string;
			createAccount: string;
		};
	};
	terms: {
		metaTitle: string;
		metaDescription: string;
		backHome: string;
		backToHomeLink: string;
		privacyLink: string;
		heading: string;
		subtitle: string;
		effective: string;
		sections: {
			s1Title: string;
			s1Body: string;
			s2Title: string;
			s2Body: string;
			s3Title: string;
			s3Body: string;
			s4Title: string;
			s4BodyPrefix: string;
			s4LinkLabel: string;
			s4BodySuffix: string;
			s5Title: string;
			s5Body: string;
			s6Title: string;
			s6BodyPrefix: string;
			s6BodySuffix: string;
		};
	};
	privacy: {
		metaTitle: string;
		metaDescription: string;
		backHome: string;
		backToHomeLink: string;
		termsLink: string;
		heading: string;
		subtitle: string;
		effective: string;
		sections: {
			s1Title: string;
			s1Body: string;
			s2Title: string;
			s2Body: string;
			s3Title: string;
			s3Body1Prefix: string;
			s3Body1Not: string;
			s3Body1Suffix: string;
			s3Body2: string;
			s4Title: string;
			s4Body: string;
			s5Title: string;
			s5BodyPrefix: string;
			s5LinkLabel: string;
			s5BodySuffix: string;
			s6Title: string;
			s6BodyPrefix: string;
			s6BodySuffix: string;
		};
	};
}

export const accountEn: AccountMessages = {
	auth: {
		login: {
			metaTitle: 'Sign In — Strtchy',
			heading: 'SIGN IN',
			subtitle: 'Pick up your routines and session history.',
			registeredSuccess: 'Account created successfully. Sign in below.',
			resetSuccess: 'Password updated. Sign in with your new password.',
			googleButton: 'Continue with Google',
			googleConnecting: 'Connecting...',
			googleStartError: 'Unable to start Google sign-in. Please try again.',
			googleNetworkError: 'Network error starting Google sign-in. Please try again.',
			orDivider: 'Or',
			missingError: 'Please fill in all fields',
			credentialsError: 'Invalid email or password',
			invalidError: 'Invalid input provided',
			emailLabel: 'Email',
			emailPlaceholder: 'you@example.com',
			passwordLabel: 'Password',
			forgotPassword: 'Forgot password?',
			submit: 'Sign In',
			noAccount: "Don't have an account?",
			createOne: 'Create one'
		},
		register: {
			metaTitle: 'Create Account — Strtchy',
			heading: 'CREATE ACCOUNT',
			subtitle: 'Save your practice history and build custom routines.',
			successTitle: 'Account created',
			successBody: 'Your account is ready. Sign in to start practicing.',
			continueToSignIn: 'Continue to Sign In',
			emailExistsError: 'An account with this email already exists',
			usernameLabel: 'Username',
			usernamePlaceholder: 'johndoe',
			passwordHint: 'Must be at least 8 characters',
			submit: 'Create Account',
			hasAccount: 'Already have an account?',
			signInLink: 'Sign in'
		},
		legalConsent: {
			prefix: 'By continuing, you agree to our',
			terms: 'Terms of Service',
			and: 'and',
			privacy: 'Privacy Policy'
		},
		forgotPassword: {
			metaTitle: 'Forgot Password — Strtchy',
			heading: 'FORGOT PASSWORD',
			subtitle: 'Enter your email and we will send you a reset link.',
			backToSignIn: 'Back to Sign In',
			missingError: 'Please enter your email address',
			submit: 'Send Reset Link',
			rememberPassword: 'Remember your password?'
		},
		resetPassword: {
			metaTitle: 'Reset Password — Strtchy',
			heading: 'RESET PASSWORD',
			subtitle: 'Choose a new password for your account.',
			invalidTokenError: 'This password reset link is invalid or has expired.',
			requestNewLink: 'Request a New Link',
			newPasswordLabel: 'New Password',
			confirmPasswordLabel: 'Confirm Password',
			submit: 'Update Password'
		}
	},
	profile: {
		metaTitle: 'Profile — Strtchy',
		defaultName: 'Your Profile',
		memberSince: 'Member since {date}',
		signOut: 'Sign Out',
		stats: {
			routines: 'routines',
			sessions: 'sessions',
			movements: 'movements',
			totalTime: 'total time'
		},
		details: {
			heading: 'PROFILE DETAILS',
			displayNameLabel: 'Display Name',
			displayNamePlaceholder: 'Your name',
			usernameLabel: 'Username',
			usernamePlaceholder: 'username',
			save: 'Save Profile'
		},
		preferences: {
			heading: 'PRACTICE PREFERENCES',
			autoAdvance: 'Auto-advance to next exercise',
			audioEnabled: 'Enable audio chimes',
			voiceEnabled: 'Enable spoken voice cues',
			keepAwake: 'Keep screen awake during practice',
			save: 'Save Preferences'
		},
		password: {
			heading: 'PASSWORD',
			description: 'Update the password you use to sign in.',
			changeButton: 'Change Password',
			currentLabel: 'Current Password',
			newLabel: 'New Password',
			confirmLabel: 'Confirm New Password',
			updateButton: 'Update Password',
			cancelButton: 'Cancel'
		},
		developer: {
			heading: 'DEVELOPER & API ACCESS',
			subtitle: 'Personal token for scripts, automations, and MCP integrations',
			copied: 'Copied',
			copyToClipboard: 'Copy to clipboard',
			currentKey: 'Current Key',
			created: 'Created',
			lastUsed: 'Last Used',
			never: 'Never',
			rotateButton: 'Rotate API Key',
			rotateWarning:
				'This will invalidate your current API key immediately. Any tools using it will stop working.',
			rotateConfirm: 'Yes, Rotate Key',
			cancelButton: 'Cancel',
			emptyDescription: 'Generate a personal key to access your account via the REST API or MCP.',
			generateButton: 'Generate API Key'
		},
		deleteAccount: {
			heading: 'DELETE ACCOUNT',
			title: 'Permanently delete account',
			description: 'Removes your profile, custom movements, custom routines, and practice history.',
			deleteButton: 'Delete Account',
			warning:
				'This permanently deletes your account and all associated data. This action cannot be undone.',
			confirmLabel: 'Type "DELETE" to confirm',
			confirmPlaceholder: 'DELETE',
			passwordLabel: 'Enter your password to confirm',
			passwordPlaceholder: 'Your password',
			confirmButton: 'Permanently Delete',
			cancelButton: 'Cancel'
		}
	},
	integrations: {
		metaTitle: 'REST API & MCP Integrations — Strtchy',
		metaDescription:
			'Connect Claude, Cursor, and custom scripts to Strtchy via our Streamable HTTP MCP server (16 tools, 3 resources, 1 prompt) and REST API.',
		hero: {
			heading: 'REST API & MCP INTEGRATIONS',
			subtitle:
				'Connect Claude, Cursor, or your own training scripts directly to Strtchy. Design custom recovery routines from recent workouts, inspect your movement library, and log practices over our Streamable HTTP MCP server or JSON REST API.',
			manageKey: 'Manage API Key',
			getKey: 'Get API Key',
			mcpSetup: 'MCP Setup'
		},
		stats: {
			mcpTools: 'MCP Tools',
			resources: 'Resources',
			prompt: 'Prompt',
			endpoint: 'Endpoint'
		},
		mcp: {
			heading: 'MCP SERVER SETUP',
			subtitlePrefix: 'Streamable HTTP (JSON-RPC 2.0) at',
			copiedUrl: 'Copied URL',
			copyEndpoint: 'Copy Endpoint',
			copied: 'Copied!',
			copy: 'Copy',
			clientNotes: {
				'claude-code': {
					label: 'Claude Code',
					filename: 'Terminal',
					note: 'Register Strtchy once with the Claude Code CLI using Streamable HTTP transport.'
				},
				'claude-desktop': {
					label: 'Claude Desktop',
					filename: 'claude_desktop_config.json',
					note: 'Add Strtchy under mcpServers via mcp-remote or native remote HTTP MCP support.'
				},
				cursor: {
					label: 'Cursor',
					filename: '.cursor/mcp.json',
					note: 'Drop into your workspace or global Cursor MCP configuration.'
				},
				http: {
					label: 'Generic HTTP',
					filename: 'JSON-RPC 2.0 (Streamable HTTP)',
					note: 'Any MCP client supporting Streamable HTTP (protocol 2025-03-26 / 2024-11-05) can call /api/mcp directly.'
				}
			},
			authNotePrefix: 'Auth headers accepted:',
			authNoteOr: 'or',
			authNoteMiddle: 'Read-only catalog tools (',
			authNoteSuffix:
				') work without a key; all write and practice tools require your personal API key.',
			toolCategories: {
				movements: 'Movements (5)',
				routines: 'Routines (5)',
				practices: 'Practices & Stats (6)'
			},
			resourcesHeading: 'MCP RESOURCES (3)',
			resourceDescriptions: {
				movements: 'Complete catalog of built-in and user custom movements.',
				routines: 'All routines with ordered movement configurations.',
				stats: '30-day and all-time practice stats summary (auth required).'
			},
			promptHeading: 'BUILT-IN PROMPT (1)',
			promptBodyPart1: 'Guided workflow prompt taking',
			promptBodyRequired: '(required) and',
			promptBodyOptional: '(optional). Instructs your assistant to inspect',
			promptBodyAnd: 'and',
			promptBodyBeforeSaving: 'before saving a balanced routine with'
		},
		workflow: {
			heading: 'AI + FITNESS WORKFLOW',
			subtitle:
				'Pair Strtchy MCP with Hevy, Garmin, Strava, or your training log to turn hard workouts into ready-to-play mobility sessions.',
			step1Title: 'Bring your workout context',
			step1Body:
				'Finish a heavy squat session in Hevy or a 10K tempo run on Garmin. Share the workout summary with Claude or Cursor alongside Strtchy MCP.',
			step2Title: 'Generate & save via MCP',
			step2Part1: 'Your assistant runs',
			step2Part2: ', matches existing movements via',
			step2Part3: ', and saves a calibrated routine with',
			step3Title: 'Press play on the mat',
			step3Part1:
				'Open the new routine in Strtchy with hands-free timers, bilateral switch cues, and voice guidance — or jump straight into the player via',
			examplePromptHeading: 'Example Assistant Prompt',
			copyPrompt: 'Copy Prompt',
			examplePromptText:
				'Look at my last Hevy leg day (or Garmin 10K run). Run design-recovery-routine in Strtchy for a 10-minute lower-body recovery session, reuse existing movements where possible, and save the routine so I can open it right now.'
		},
		rest: {
			heading: 'REST API QUICK REFERENCE',
			subtitlePart1: 'Standard JSON endpoints authenticated via',
			subtitlePart2: 'Rate limit: 60 requests / minute per IP.',
			tableEndpoint: 'Endpoint',
			tableMethods: 'Methods',
			tableAuth: 'Auth',
			tableDescription: 'Description',
			endpointAuthBearerCookie: 'Bearer / Cookie',
			endpointAuthMcp: 'Optional reads · Required writes',
			endpointDescriptions: {
				movements: 'List built-in + custom movements or create a custom movement.',
				movementById: 'Inspect, update, or delete a user-owned movement.',
				routines: 'List routines with movement counts or create a routine with movementsData.',
				routineById: 'Fetch ordered movements, replace movementsData, or delete a custom routine.',
				practices:
					'Paginated practice history (limit, offset, routineId, completedOnly, from, to) and session logging.',
				practiceStats:
					'Aggregated stretching totals, streak context, top routines, and most practiced movements (?days=30).',
				mcp: 'Streamable HTTP MCP server (JSON-RPC 2.0) exposing 16 tools, 3 resources, and 1 prompt.'
			},
			curlTitles: {
				listMovements: 'List movements',
				createRoutine: 'Create a custom routine',
				fetchStats: 'Fetch 30-day practice stats'
			}
		},
		cta: {
			heading: 'READY TO CONNECT YOUR TOOLS?',
			loggedInPart1: 'Generate or rotate your personal',
			loggedInPart2: 'API key in seconds from your profile settings.',
			loggedOutPart1: 'Create a free Strtchy account to generate your personal',
			loggedOutPart2: 'API key for MCP and REST API access.',
			openProfile: 'Open Profile Settings',
			createAccount: 'Create Account'
		}
	},
	terms: {
		metaTitle: 'Terms of Service — Strtchy',
		metaDescription: 'Terms of Service for Strtchy guided stretching and mobility routines.',
		backHome: 'Home',
		backToHomeLink: '← Back to Home',
		privacyLink: 'Privacy Policy →',
		heading: 'TERMS OF SERVICE',
		subtitle: 'Please read these terms carefully before using Strtchy.',
		effective: 'Effective Nov 2026',
		sections: {
			s1Title: '01. HEALTH & FITNESS DISCLAIMER',
			s1Body:
				'Strtchy provides guided stretching and mobility routines for general informational and personal fitness purposes only. Nothing in the app constitutes medical advice, diagnosis, or physical therapy treatment. Always consult a qualified physician or healthcare provider before starting a new stretching or exercise program, especially if you have an existing injury or medical condition. Stop immediately if you experience sharp pain, dizziness, or unusual discomfort.',
			s2Title: '02. ACCEPTABLE USE',
			s2Body:
				"You agree to use Strtchy only for lawful, personal, non-commercial purposes. You must not attempt to disrupt the service, bypass authentication or rate limits, scrape data automatically, or interfere with other users' access to the platform.",
			s3Title: '03. USER-GENERATED ROUTINES & MOVEMENTS',
			s3Body:
				'When you create custom movements or routines in Strtchy, you retain ownership of the content you create. You are solely responsible for ensuring your custom routines are appropriate for your own physical condition and do not infringe upon any third-party intellectual property or rights.',
			s4Title: '04. ACCOUNT TERMINATION',
			s4BodyPrefix:
				'You may stop using Strtchy and permanently delete your account at any time from your',
			s4LinkLabel: 'Profile',
			s4BodySuffix:
				'page. We reserve the right to suspend or terminate accounts that violate these terms, abuse the service, or pose a security risk.',
			s5Title: '05. LIMITATION OF LIABILITY',
			s5Body:
				'Strtchy is provided on an "as is" and "as available" basis without warranties of any kind, express or implied. To the fullest extent permitted by applicable law, Strtchy and its operators shall not be liable for any physical injury, data loss, or indirect, incidental, or consequential damages arising from your use of the service.',
			s6Title: '06. CHANGES & CONTACT',
			s6BodyPrefix:
				'We may update these Terms of Service from time to time. Continued use of Strtchy after changes take effect constitutes acceptance of the revised terms. If you have questions about these terms, contact us at',
			s6BodySuffix: '.'
		}
	},
	privacy: {
		metaTitle: 'Privacy Policy — Strtchy',
		metaDescription: 'How Strtchy collects, stores, and protects your information.',
		backHome: 'Home',
		backToHomeLink: '← Back to Home',
		termsLink: 'Terms of Service →',
		heading: 'PRIVACY POLICY',
		subtitle: 'How Strtchy collects, stores, and protects your information.',
		effective: 'Effective Nov 2026',
		sections: {
			s1Title: '01. INFORMATION WE COLLECT',
			s1Body:
				'When you create an account, we collect your name/username and email address along with a securely hashed password. As you use Strtchy, we store the practice logs, session durations, ratings, and custom routines or movements you create.',
			s2Title: '02. DATA STORAGE',
			s2Body:
				'Your account details, custom routines, custom movements, and practice history are stored in our SQLite database solely to run the application and keep your training history available across sessions. We do not sell, rent, or trade your personal data to third parties.',
			s3Title: '03. STRICTLY NECESSARY COOKIES & COOKIELESS ANALYTICS',
			s3Body1Prefix:
				'Strtchy uses only strictly necessary, first-party cookies required for core functionality: an authentication session cookie when you sign in, and a temporary guest session cookie when you practice without an account so your session can be saved if you choose to register. We do',
			s3Body1Not: 'not',
			s3Body1Suffix:
				'use third-party advertising cookies, cross-site trackers, or invasive behavioral tracking.',
			s3Body2:
				'To measure aggregate usage and diagnose crashes, we use privacy-friendly, cookieless analytics (Umami) and error monitoring (Sentry) configured without personally identifiable information.',
			s4Title: '04. TRANSACTIONAL EMAIL',
			s4Body:
				'We use your email address only for essential transactional messages—such as password reset links and critical account security notices. We do not send unsolicited marketing emails.',
			s5Title: '05. YOUR RIGHTS & ACCOUNT DELETION',
			s5BodyPrefix:
				'You are in control of your data. You can permanently delete your account—along with your associated practice logs and custom routines—at any time directly from your',
			s5LinkLabel: 'Profile',
			s5BodySuffix: 'page.',
			s6Title: '06. CONTACT',
			s6BodyPrefix:
				'If you have any questions about this Privacy Policy or how your data is handled, contact us at',
			s6BodySuffix: '.'
		}
	}
};

export const accountEs: AccountMessages = {
	auth: {
		login: {
			metaTitle: 'Iniciar sesión — Strtchy',
			heading: 'INICIAR SESIÓN',
			subtitle: 'Retoma tus rutinas y tu historial de sesiones.',
			registeredSuccess: 'Cuenta creada correctamente. Inicia sesión abajo.',
			resetSuccess: 'Contraseña actualizada. Inicia sesión con tu nueva contraseña.',
			googleButton: 'Continuar con Google',
			googleConnecting: 'Conectando...',
			googleStartError: 'No se pudo iniciar sesión con Google. Intenta de nuevo.',
			googleNetworkError: 'Error de red al iniciar sesión con Google. Intenta de nuevo.',
			orDivider: 'O',
			missingError: 'Por favor completa todos los campos',
			credentialsError: 'Correo o contraseña inválidos',
			invalidError: 'Los datos ingresados no son válidos',
			emailLabel: 'Correo electrónico',
			emailPlaceholder: 'tu@ejemplo.com',
			passwordLabel: 'Contraseña',
			forgotPassword: '¿Olvidaste tu contraseña?',
			submit: 'Iniciar sesión',
			noAccount: '¿No tienes una cuenta?',
			createOne: 'Crea una'
		},
		register: {
			metaTitle: 'Crear cuenta — Strtchy',
			heading: 'CREAR CUENTA',
			subtitle: 'Guarda tu historial de prácticas y crea rutinas personalizadas.',
			successTitle: 'Cuenta creada',
			successBody: 'Tu cuenta está lista. Inicia sesión para empezar a practicar.',
			continueToSignIn: 'Ir a iniciar sesión',
			emailExistsError: 'Ya existe una cuenta con este correo electrónico',
			usernameLabel: 'Nombre de usuario',
			usernamePlaceholder: 'tuusuario',
			passwordHint: 'Debe tener al menos 8 caracteres',
			submit: 'Crear cuenta',
			hasAccount: '¿Ya tienes una cuenta?',
			signInLink: 'Inicia sesión'
		},
		legalConsent: {
			prefix: 'Al continuar, aceptas nuestros',
			terms: 'Términos de servicio',
			and: 'y la',
			privacy: 'Política de privacidad'
		},
		forgotPassword: {
			metaTitle: 'Recuperar contraseña — Strtchy',
			heading: 'RECUPERAR CONTRASEÑA',
			subtitle: 'Ingresa tu correo y te enviaremos un enlace para restablecerla.',
			backToSignIn: 'Volver a iniciar sesión',
			missingError: 'Por favor ingresa tu correo electrónico',
			submit: 'Enviar enlace',
			rememberPassword: '¿Recuerdas tu contraseña?'
		},
		resetPassword: {
			metaTitle: 'Restablecer contraseña — Strtchy',
			heading: 'RESTABLECER CONTRASEÑA',
			subtitle: 'Elige una nueva contraseña para tu cuenta.',
			invalidTokenError: 'Este enlace de restablecimiento no es válido o ya expiró.',
			requestNewLink: 'Solicitar un nuevo enlace',
			newPasswordLabel: 'Nueva contraseña',
			confirmPasswordLabel: 'Confirmar contraseña',
			submit: 'Actualizar contraseña'
		}
	},
	profile: {
		metaTitle: 'Perfil — Strtchy',
		defaultName: 'Tu perfil',
		memberSince: 'Miembro desde {date}',
		signOut: 'Cerrar sesión',
		stats: {
			routines: 'rutinas',
			sessions: 'sesiones',
			movements: 'movimientos',
			totalTime: 'tiempo total'
		},
		details: {
			heading: 'DETALLES DEL PERFIL',
			displayNameLabel: 'Nombre para mostrar',
			displayNamePlaceholder: 'Tu nombre',
			usernameLabel: 'Nombre de usuario',
			usernamePlaceholder: 'usuario',
			save: 'Guardar perfil'
		},
		preferences: {
			heading: 'PREFERENCIAS DE PRÁCTICA',
			autoAdvance: 'Avanzar automáticamente al siguiente ejercicio',
			audioEnabled: 'Activar tonos de audio',
			voiceEnabled: 'Activar indicaciones de voz',
			keepAwake: 'Mantener la pantalla encendida durante la práctica',
			save: 'Guardar preferencias'
		},
		password: {
			heading: 'CONTRASEÑA',
			description: 'Actualiza la contraseña que usas para iniciar sesión.',
			changeButton: 'Cambiar contraseña',
			currentLabel: 'Contraseña actual',
			newLabel: 'Nueva contraseña',
			confirmLabel: 'Confirmar nueva contraseña',
			updateButton: 'Actualizar contraseña',
			cancelButton: 'Cancelar'
		},
		developer: {
			heading: 'ACCESO DE DESARROLLADOR Y API',
			subtitle: 'Token personal para scripts, automatizaciones e integraciones MCP',
			copied: 'Copiada',
			copyToClipboard: 'Copiar al portapapeles',
			currentKey: 'Clave actual',
			created: 'Creada',
			lastUsed: 'Último uso',
			never: 'Nunca',
			rotateButton: 'Rotar clave API',
			rotateWarning:
				'Esto invalidará tu clave API actual de inmediato. Cualquier herramienta que la use dejará de funcionar.',
			rotateConfirm: 'Sí, rotar clave',
			cancelButton: 'Cancelar',
			emptyDescription:
				'Genera una clave personal para acceder a tu cuenta mediante la REST API o MCP.',
			generateButton: 'Generar clave API'
		},
		deleteAccount: {
			heading: 'ELIMINAR CUENTA',
			title: 'Eliminar cuenta permanentemente',
			description:
				'Elimina tu perfil, movimientos personalizados, rutinas personalizadas e historial de prácticas.',
			deleteButton: 'Eliminar cuenta',
			warning:
				'Esto elimina permanentemente tu cuenta y todos los datos asociados. Esta acción no se puede deshacer.',
			confirmLabel: 'Escribe "DELETE" para confirmar',
			confirmPlaceholder: 'DELETE',
			passwordLabel: 'Ingresa tu contraseña para confirmar',
			passwordPlaceholder: 'Tu contraseña',
			confirmButton: 'Eliminar permanentemente',
			cancelButton: 'Cancelar'
		}
	},
	integrations: {
		metaTitle: 'Integraciones REST API y MCP — Strtchy',
		metaDescription:
			'Conecta Claude, Cursor y tus scripts a Strtchy mediante nuestro servidor MCP Streamable HTTP (16 herramientas, 3 recursos, 1 prompt) y nuestra REST API.',
		hero: {
			heading: 'INTEGRACIONES REST API Y MCP',
			subtitle:
				'Conecta Claude, Cursor o tus propios scripts de entrenamiento directamente a Strtchy. Diseña rutinas de recuperación personalizadas a partir de tus entrenamientos recientes, consulta tu biblioteca de movimientos y registra prácticas mediante nuestro servidor MCP Streamable HTTP o la REST API JSON.',
			manageKey: 'Gestionar clave API',
			getKey: 'Obtener clave API',
			mcpSetup: 'Configurar MCP'
		},
		stats: {
			mcpTools: 'Herramientas MCP',
			resources: 'Recursos',
			prompt: 'Prompt',
			endpoint: 'Endpoint'
		},
		mcp: {
			heading: 'CONFIGURACIÓN DEL SERVIDOR MCP',
			subtitlePrefix: 'Streamable HTTP (JSON-RPC 2.0) en',
			copiedUrl: 'URL copiada',
			copyEndpoint: 'Copiar endpoint',
			copied: '¡Copiado!',
			copy: 'Copiar',
			clientNotes: {
				'claude-code': {
					label: 'Claude Code',
					filename: 'Terminal',
					note: 'Registra Strtchy una sola vez en la CLI de Claude Code usando transporte Streamable HTTP.'
				},
				'claude-desktop': {
					label: 'Claude Desktop',
					filename: 'claude_desktop_config.json',
					note: 'Agrega Strtchy bajo mcpServers mediante mcp-remote o soporte nativo de MCP HTTP remoto.'
				},
				cursor: {
					label: 'Cursor',
					filename: '.cursor/mcp.json',
					note: 'Agrégalo a la configuración MCP de tu espacio de trabajo o global en Cursor.'
				},
				http: {
					label: 'HTTP genérico',
					filename: 'JSON-RPC 2.0 (Streamable HTTP)',
					note: 'Cualquier cliente MCP compatible con Streamable HTTP (protocolo 2025-03-26 / 2024-11-05) puede llamar directamente a /api/mcp.'
				}
			},
			authNotePrefix: 'Encabezados de autenticación aceptados:',
			authNoteOr: 'o',
			authNoteMiddle: 'Las herramientas de catálogo de solo lectura (',
			authNoteSuffix:
				') funcionan sin clave; todas las herramientas de escritura y práctica requieren tu clave API personal.',
			toolCategories: {
				movements: 'Movimientos (5)',
				routines: 'Rutinas (5)',
				practices: 'Prácticas y estadísticas (6)'
			},
			resourcesHeading: 'RECURSOS MCP (3)',
			resourceDescriptions: {
				movements: 'Catálogo completo de movimientos integrados y personalizados del usuario.',
				routines: 'Todas las rutinas con configuraciones ordenadas de movimientos.',
				stats: 'Resumen de estadísticas de práctica de 30 días e histórico total (requiere autenticación).'
			},
			promptHeading: 'PROMPT INTEGRADO (1)',
			promptBodyPart1: 'Prompt de flujo guiado que recibe',
			promptBodyRequired: '(obligatorio) y',
			promptBodyOptional: '(opcional). Indica a tu asistente que consulte',
			promptBodyAnd: 'y',
			promptBodyBeforeSaving: 'antes de guardar una rutina equilibrada con'
		},
		workflow: {
			heading: 'FLUJO IA + ENTRENAMIENTO',
			subtitle:
				'Combina Strtchy MCP con Hevy, Garmin, Strava o tu registro de entrenamiento para convertir sesiones exigentes en rutinas de movilidad listas para practicar.',
			step1Title: 'Aporta el contexto de tu entrenamiento',
			step1Body:
				'Termina una sesión pesada de sentadillas en Hevy o una carrera de 10K en Garmin. Comparte el resumen con Claude o Cursor junto a Strtchy MCP.',
			step2Title: 'Genera y guarda vía MCP',
			step2Part1: 'Tu asistente ejecuta',
			step2Part2: ', busca movimientos existentes con',
			step2Part3: ' y guarda una rutina calibrada con',
			step3Title: 'Dale play sobre el mat',
			step3Part1:
				'Abre la nueva rutina en Strtchy con temporizadores manos libres, avisos de cambio de lado y guía por voz — o entra directo al reproductor en',
			examplePromptHeading: 'Prompt de ejemplo para tu asistente',
			copyPrompt: 'Copiar prompt',
			examplePromptText:
				'Revisa mi último día de pierna en Hevy (o mi carrera de 10K en Garmin). Ejecuta design-recovery-routine en Strtchy para una sesión de recuperación de tren inferior de 10 minutos, reutiliza movimientos existentes cuando sea posible y guarda la rutina para abrirla ahora mismo.'
		},
		rest: {
			heading: 'REFERENCIA RÁPIDA DE REST API',
			subtitlePart1: 'Endpoints JSON estándar autenticados mediante',
			subtitlePart2: 'Límite de uso: 60 solicitudes / minuto por IP.',
			tableEndpoint: 'Endpoint',
			tableMethods: 'Métodos',
			tableAuth: 'Autenticación',
			tableDescription: 'Descripción',
			endpointAuthBearerCookie: 'Bearer / Cookie',
			endpointAuthMcp: 'Lecturas opcionales · Escrituras obligatorias',
			endpointDescriptions: {
				movements: 'Lista movimientos integrados y personalizados, o crea un movimiento personalizado.',
				movementById: 'Consulta, actualiza o elimina un movimiento creado por el usuario.',
				routines: 'Lista rutinas con su cantidad de movimientos o crea una rutina con movementsData.',
				routineById:
					'Obtén movimientos ordenados, reemplaza movementsData o elimina una rutina personalizada.',
				practices:
					'Historial paginado de prácticas (limit, offset, routineId, completedOnly, from, to) y registro de sesiones.',
				practiceStats:
					'Totales agregados de estiramiento, contexto de racha, rutinas principales y movimientos más practicados (?days=30).',
				mcp: 'Servidor MCP Streamable HTTP (JSON-RPC 2.0) que expone 16 herramientas, 3 recursos y 1 prompt.'
			},
			curlTitles: {
				listMovements: 'Listar movimientos',
				createRoutine: 'Crear una rutina personalizada',
				fetchStats: 'Consultar estadísticas de 30 días'
			}
		},
		cta: {
			heading: '¿LISTO PARA CONECTAR TUS HERRAMIENTAS?',
			loggedInPart1: 'Genera o rota tu clave API personal',
			loggedInPart2: 'en segundos desde la configuración de tu perfil.',
			loggedOutPart1: 'Crea una cuenta gratuita en Strtchy para generar tu clave API personal',
			loggedOutPart2: 'para acceder al servidor MCP y la REST API.',
			openProfile: 'Abrir configuración de perfil',
			createAccount: 'Crear cuenta'
		}
	},
	terms: {
		metaTitle: 'Términos de servicio — Strtchy',
		metaDescription: 'Términos de servicio de Strtchy para rutinas guiadas de estiramiento y movilidad.',
		backHome: 'Inicio',
		backToHomeLink: '← Volver al inicio',
		privacyLink: 'Política de privacidad →',
		heading: 'TÉRMINOS DE SERVICIO',
		subtitle: 'Lee estos términos detenidamente antes de usar Strtchy.',
		effective: 'Vigente desde nov 2026',
		sections: {
			s1Title: '01. AVISO DE SALUD Y ACTIVIDAD FÍSICA',
			s1Body:
				'Strtchy ofrece rutinas guiadas de estiramiento y movilidad únicamente con fines informativos generales y de bienestar físico personal. Nada en la aplicación constituye asesoramiento médico, diagnóstico ni tratamiento de fisioterapia. Consulta siempre a un médico o profesional de la salud calificado antes de iniciar un nuevo programa de estiramiento o ejercicio, especialmente si tienes una lesión o condición médica previa. Detente de inmediato si sientes dolor agudo, mareo o molestia inusual.',
			s2Title: '02. USO ACEPTABLE',
			s2Body:
				'Aceptas usar Strtchy únicamente para fines lícitos, personales y no comerciales. No debes intentar interrumpir el servicio, evadir controles de autenticación o límites de uso, extraer datos de forma automatizada ni interferir con el acceso de otros usuarios a la plataforma.',
			s3Title: '03. RUTINAS Y MOVIMIENTOS CREADOS POR EL USUARIO',
			s3Body:
				'Cuando creas movimientos o rutinas personalizadas en Strtchy, conservas la titularidad del contenido que creas. Eres el único responsable de asegurarte de que tus rutinas personalizadas sean adecuadas para tu condición física y de que no infrinjan derechos de propiedad intelectual ni derechos de terceros.',
			s4Title: '04. TERMINACIÓN DE LA CUENTA',
			s4BodyPrefix:
				'Puedes dejar de usar Strtchy y eliminar permanentemente tu cuenta en cualquier momento desde tu página de',
			s4LinkLabel: 'Perfil',
			s4BodySuffix:
				'. Nos reservamos el derecho de suspender o cancelar cuentas que infrinjan estos términos, hagan un uso indebido del servicio o representen un riesgo de seguridad.',
			s5Title: '05. LIMITACIÓN DE RESPONSABILIDAD',
			s5Body:
				'Strtchy se ofrece «tal cual» y «según disponibilidad», sin garantías de ningún tipo, expresas o implícitas. En la máxima medida permitida por la ley aplicable, Strtchy y sus operadores no serán responsables por lesiones físicas, pérdida de datos ni daños indirectos, incidentales o consecuentes derivados del uso del servicio.',
			s6Title: '06. CAMBIOS Y CONTACTO',
			s6BodyPrefix:
				'Podemos actualizar estos Términos de servicio periódicamente. El uso continuado de Strtchy después de que los cambios entren en vigor constituye la aceptación de los términos revisados. Si tienes preguntas sobre estos términos, escríbenos a',
			s6BodySuffix: '.'
		}
	},
	privacy: {
		metaTitle: 'Política de privacidad — Strtchy',
		metaDescription: 'Cómo Strtchy recopila, almacena y protege tu información.',
		backHome: 'Inicio',
		backToHomeLink: '← Volver al inicio',
		termsLink: 'Términos de servicio →',
		heading: 'POLÍTICA DE PRIVACIDAD',
		subtitle: 'Cómo Strtchy recopila, almacena y protege tu información.',
		effective: 'Vigente desde nov 2026',
		sections: {
			s1Title: '01. INFORMACIÓN QUE RECOPILAMOS',
			s1Body:
				'Cuando creas una cuenta, recopilamos tu nombre o nombre de usuario y tu correo electrónico junto con una contraseña almacenada mediante hash seguro. Mientras usas Strtchy, guardamos los registros de práctica, duraciones de sesión, calificaciones y las rutinas o movimientos personalizados que creas.',
			s2Title: '02. ALMACENAMIENTO DE DATOS',
			s2Body:
				'Los datos de tu cuenta, rutinas personalizadas, movimientos personalizados e historial de prácticas se almacenan en nuestra base de datos SQLite únicamente para operar la aplicación y mantener tu historial disponible entre sesiones. No vendemos, alquilamos ni intercambiamos tus datos personales con terceros.',
			s3Title: '03. COOKIES ESTRICTAMENTE NECESARIAS Y ANALÍTICA SIN COOKIES',
			s3Body1Prefix:
				'Strtchy utiliza únicamente cookies propias estrictamente necesarias para el funcionamiento básico: una cookie de sesión de autenticación cuando inicias sesión y una cookie temporal de invitado cuando practicas sin cuenta para poder guardar tu sesión si decides registrarte.',
			s3Body1Not: 'No',
			s3Body1Suffix:
				'utilizamos cookies publicitarias de terceros, rastreadores entre sitios ni seguimiento conductual invasivo.',
			s3Body2:
				'Para medir el uso agregado y diagnosticar fallos, empleamos analítica respetuosa con la privacidad y sin cookies (Umami) y monitoreo de errores (Sentry) configurados sin información personal identificable.',
			s4Title: '04. CORREOS TRANSACCIONALES',
			s4Body:
				'Usamos tu correo electrónico únicamente para mensajes transaccionales esenciales, como enlaces para restablecer la contraseña y avisos críticos de seguridad de la cuenta. No enviamos correos promocionales no solicitados.',
			s5Title: '05. TUS DERECHOS Y ELIMINACIÓN DE CUENTA',
			s5BodyPrefix:
				'Tienes el control de tus datos. Puedes eliminar permanentemente tu cuenta —junto con tus registros de práctica y rutinas personalizadas asociadas— en cualquier momento directamente desde tu página de',
			s5LinkLabel: 'Perfil',
			s5BodySuffix: '.',
			s6Title: '06. CONTACTO',
			s6BodyPrefix:
				'Si tienes preguntas sobre esta Política de privacidad o sobre cómo se manejan tus datos, escríbenos a',
			s6BodySuffix: '.'
		}
	}
};

const accountDictionaries: Record<Locale, AccountMessages> = {
	en: accountEn,
	es: accountEs
};

export function getAccountMessages(locale: Locale): AccountMessages {
	return accountDictionaries[locale];
}

const serverMessageEsMap: Record<string, string> = {
	'Not authenticated': 'No has iniciado sesión',
	'Name is required': 'El nombre es obligatorio',
	'Profile updated successfully': 'Perfil actualizado correctamente',
	'Failed to update profile': 'No se pudo actualizar el perfil',
	'Preferences updated successfully': 'Preferencias actualizadas correctamente',
	'Failed to update preferences': 'No se pudieron actualizar las preferencias',
	'All password fields are required': 'Todos los campos de contraseña son obligatorios',
	'Invalid password data': 'Datos de contraseña inválidos',
	'New passwords do not match': 'Las contraseñas nuevas no coinciden',
	'Password must be at least 6 characters': 'La contraseña debe tener al menos 6 caracteres',
	'Password must be at least 8 characters.': 'La contraseña debe tener al menos 8 caracteres.',
	'Passwords do not match.': 'Las contraseñas no coinciden.',
	'Invalid or missing reset token.': 'Token de restablecimiento inválido o faltante.',
	'Current password is incorrect': 'La contraseña actual es incorrecta',
	'Cannot change password for this account': 'No se puede cambiar la contraseña de esta cuenta',
	'Password changed successfully': 'Contraseña actualizada correctamente',
	'Failed to change password': 'No se pudo cambiar la contraseña',
	'Please type DELETE to confirm account deletion':
		'Escribe DELETE para confirmar la eliminación de la cuenta',
	'Password is required to delete account': 'Se requiere tu contraseña para eliminar la cuenta',
	'Failed to delete account. Please check your password.':
		'No se pudo eliminar la cuenta. Verifica tu contraseña.',
	'Failed to rotate API key': 'No se pudo rotar la clave API',
	'API key generated. Copy it now — it will not be shown again.':
		'Clave API generada. Cópiala ahora; no se volverá a mostrar.',
	'If an account exists for that email, a password reset link has been sent.':
		'Si existe una cuenta para ese correo, se ha enviado un enlace para restablecer la contraseña.',
	'Unable to process password reset request':
		'No se pudo procesar la solicitud de restablecimiento de contraseña'
};

/**
 * Translates known English server action messages into Spanish when the active locale is `es`.
 */
export function translateAccountServerMessage(
	locale: Locale,
	raw: string | null | undefined
): string {
	if (!raw) return '';
	if (locale === 'en') return raw;
	return serverMessageEsMap[raw] ?? raw;
}
