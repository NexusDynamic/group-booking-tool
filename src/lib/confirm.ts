import { enhance } from '$app/forms';

/**
 * `enhance` for forms that need a confirmation first:
 * `<form {@attach enhanceWithConfirm('Delete this?')}>`.
 *
 * Don't use an `onsubmit` handler calling `preventDefault()` for this: `enhance`
 * ignores `defaultPrevented` and submits anyway. Only its own `cancel` stops it.
 */
export function enhanceWithConfirm(message: string) {
	return enhance(({ cancel }) => {
		if (!confirm(message)) cancel();
	});
}
