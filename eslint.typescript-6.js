// typescript-eslint and eslint-plugin-svelte need the TypeScript 6 API and don't
// support TypeScript 7 yet. Make `typescript` resolve to TypeScript 6 (the
// `typescript-6` dev dependency) in the ESLint process only; everything else keeps
// using 7.
//
// Must be imported before them in eslint.config.js. Delete this file and the
// `typescript-6` dependency once typescript-eslint supports 7:
// https://github.com/typescript-eslint/typescript-eslint/issues/13457
import { registerHooks } from 'node:module';

registerHooks({
	resolve(specifier, context, nextResolve) {
		if (specifier !== 'typescript' && !specifier.startsWith('typescript/')) {
			return nextResolve(specifier, context);
		}
		return nextResolve(specifier.replace('typescript', 'typescript-6'), {
			...context,
			parentURL: import.meta.url
		});
	}
});
