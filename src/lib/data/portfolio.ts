import type { PlatformId } from '#lib/cp/types';

export interface PortfolioIdentity {
	displayName: string;
	handle: string;
	headline: string;
	subheading: string;
	bio: string;
	availability: string;
}

export interface SocialLink {
	label: string;
	url: string;
}

export interface ContactConfig {
	resumePdf: string;
	resumeBrowserUrl: string;
	email: string;
	mailtoEnabled: boolean;
	socials: SocialLink[];
}

export interface ProjectLink {
	label: string;
	url: string;
}

export interface ProjectEntry {
	name: string;
	description: string;
	liveDemoUrl?: string;
	youtubeUrl?: string;
	details?: string[];
	technologies: string[];
	links: ProjectLink[];
}

export interface CompetitiveProfileConfig {
	platform: PlatformId;
	handle: string;
	enabled: boolean;
}

export interface AboutMetric {
	label: string;
	value: string;
}

export interface ExperienceEntry {
	role: string;
	company: string;
	period: string;
	location?: string;
	summary: string;
	highlights: string[];
	technologies: string[];
}

export interface ContactSummary {
	education: string;
	experience: string;
	competitiveProgramming: string;
	coreTools: string[];
}

/**
 * PLACEHOLDER / DUMMY IDENTITY COPY
 * Replace these strings with your own details before deploying to production.
 */
export const identity: PortfolioIdentity = {
	displayName: 'Nitesh Kumar Patel',
	handle: 'niteshpatelsd',
	headline: 'Low Latency C++ · Systems Developer\n& Competitive Programmer.',
	subheading:
		'Low-latency C++ & systems engineer with experience as a Software Engineering Intern and Infosys DSE. (Placeholder copy)',
	bio: 'Hi, I am Nitesh Kumar Patel. I enjoy systems programming, graph algorithms, and clean software architecture. Replace this dummy bio in src/lib/data/portfolio.ts with your own background.',
	availability: 'Open to software engineering roles and systems collaborations (placeholder).'
};

/**
 * PLACEHOLDER CONTACT & RESUME CONFIG
 * Replace static/assets/resume.pdf with your final resume PDF and update email/socials.
 */
export const contact: ContactConfig = {
	resumePdf: '/assets/resume.pdf',
	resumeBrowserUrl: '/assets/resume.pdf',
	email: 'niteshpatelsd@proton.me',
	mailtoEnabled: true,
	socials: [
		{ label: 'GitHub', url: 'https://github.com/niteshpatelsd' },
		{ label: 'LinkedIn', url: 'https://linkedin.com/in/niteshpatelsd' }
	]
};

/**
 * PLACEHOLDER / DUMMY PROJECTS
 * Ordered explicitly as shown on the Projects page. Replace with your real projects and URLs.
 */
export const projects: ProjectEntry[] = [
	{
		name: 'GraphFlow Engine (Demo)',
		description:
			'Placeholder in-memory graph traversal and shortest-path benchmark runner written in C++.',
		liveDemoUrl: 'https://github.com/niteshpatelsd',
		youtubeUrl: '', // Replace with your walkthrough link, e.g. https://www.youtube.com/watch?v=...
		details: [
			'Placeholder: CSR-backed adjacency representation minimizing cache misses during BFS and Dijkstra.',
			'Placeholder: Repeatable microbenchmark harness comparing latency across sparse and dense graphs.'
		],
		technologies: ['C++20', 'CMake', 'Algorithms'],
		links: [
			{ label: 'GitHub', url: 'https://github.com/niteshpatelsd' },
			{ label: 'Docs', url: 'https://github.com/niteshpatelsd' }
		]
	},
	{
		name: 'KVStore Raft (Demo)',
		description:
			'Placeholder distributed key-value prototype exploring log replication and snapshot recovery.',
		liveDemoUrl: 'https://github.com/niteshpatelsd',
		youtubeUrl: '',
		details: [
			'Placeholder: Leader election, append-entries batching, and write-ahead log compaction.',
			'Placeholder: Deterministic fault-injection scenarios for partition and restart verification.'
		],
		technologies: ['Go', 'Raft', 'Storage'],
		links: [
			{ label: 'GitHub', url: 'https://github.com/niteshpatelsd' },
			{ label: 'Architecture', url: 'https://github.com/niteshpatelsd' }
		]
	},
	{
		name: 'Contest Ledger (Demo)',
		description:
			'Placeholder contest archive and rating-history aggregator across major competitive judges.',
		liveDemoUrl: 'https://github.com/niteshpatelsd',
		youtubeUrl: '',
		details: [
			'Placeholder: Normalizes rating deltas and rank snapshots across Codeforces, LeetCode, CodeChef, and AtCoder.',
			'Placeholder: Server-cached JSON endpoints with safe fallback when upstream APIs throttle.'
		],
		technologies: ['TypeScript', 'SvelteKit', 'REST'],
		links: [
			{ label: 'GitHub', url: 'https://github.com/niteshpatelsd' },
			{ label: 'Live Demo', url: 'https://github.com/niteshpatelsd' }
		]
	},
	{
		name: 'StackVM (Demo)',
		description:
			'Placeholder stack-based bytecode interpreter and minimal assembler for expression evaluation.',
		liveDemoUrl: 'https://github.com/niteshpatelsd',
		youtubeUrl: '',
		details: [
			'Placeholder: Compact bytecode instruction set supporting calls, jumps, and locals.',
			'Placeholder: Step-by-step stack trace disassembler for debugging compiled programs.'
		],
		technologies: ['Rust', 'Compilers', 'CLI'],
		links: [{ label: 'GitHub', url: 'https://github.com/niteshpatelsd' }]
	}
];

/**
 * REAL OWNER HANDLES FOR COMPETITIVE PROGRAMMING
 * Handles provided by owner: niteshpatelsd across all four platforms.
 */
export const competitiveProfiles: CompetitiveProfileConfig[] = [
	{ platform: 'codeforces', handle: 'niteshpatelsd', enabled: true },
	{ platform: 'leetcode', handle: 'niteshpatelsd', enabled: true },
	{ platform: 'codechef', handle: 'niteshpatelsd', enabled: true },
	{ platform: 'atcoder', handle: 'niteshpatelsd', enabled: true }
];

/**
 * Optional static metrics for About page.
 * Leave empty to render only verified live/cached metrics from the CP adapters.
 */
export const aboutMetrics: AboutMetric[] = [];

/**
 * PLACEHOLDER TECHNOLOGY PILLS
 * Replace with your preferred stack.
 */
export const technologyStack: string[] = [
	'C++',
	'TypeScript',
	'Go',
	'Rust',
	'Python',
	'SvelteKit',
	'Linux',
	'Algorithms'
];

/**
 * EXPERIENCE ENTRIES
 * Update dates, location, and bullet points with your exact achievements.
 */
export const experiences: ExperienceEntry[] = [
	{
		role: 'Digital Specialist Engineer (DSE)',
		company: 'Infosys',
		period: 'Duration (Placeholder)',
		location: 'India',
		summary:
			'Full-stack and backend systems engineering role focused on scalable services, performance tuning, and production delivery (replace with your exact team/stack).',
		highlights: [
			'Placeholder: Designed and delivered modular backend services and performance optimizations.',
			'Placeholder: Collaborated across engineering teams on debugging, code reviews, and reliability.'
		],
		technologies: ['C++', 'Backend Systems', 'SQL', 'Linux']
	},
	{
		role: 'Software Engineering Intern',
		company: 'Internship (Placeholder Company)',
		period: 'Duration (Placeholder)',
		location: 'Remote / India',
		summary:
			'Hands-on software engineering internship building production features, tooling, and automated tests (replace with company and project details).',
		highlights: [
			'Placeholder: Built and tested core feature modules under senior engineering mentorship.',
			'Placeholder: Improved execution efficiency and reduced bottlenecks in existing workflows.'
		],
		technologies: ['C++', 'Algorithms', 'Git', 'Testing']
	}
];

/**
 * PLACEHOLDER CONTACT SUMMARY
 * Replace with verified education, experience, and tools.
 */
export const summary: ContactSummary = {
	education: 'B.Tech in Computer Science (Placeholder)',
	experience: 'Infosys (Digital Specialist Engineer) & Software Engineering Internship',
	competitiveProgramming: 'Active competitor as niteshpatelsd on CF, LC, AtCoder & CC',
	coreTools: ['C++', 'TypeScript', 'Python', 'Go', 'Linux', 'Git']
};
