import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enhanceWithConfirm } from './confirm.js';

describe('enhanceWithConfirm', () => {
	let form: HTMLFormElement;
	let detach: (() => void) | void;

	beforeEach(() => {
		form = document.createElement('form');
		form.method = 'post';
		form.action = '?/delete';
		document.body.append(form);
		detach = enhanceWithConfirm('Delete this?')(form);
	});

	afterEach(() => {
		detach?.();
		form.remove();
		vi.restoreAllMocks();
	});

	function submit(confirmed: boolean) {
		const confirm = vi.spyOn(window, 'confirm').mockReturnValue(confirmed);
		// An aborted request ends the submission without needing a running app.
		const fetch = vi
			.spyOn(window, 'fetch')
			.mockRejectedValue(new DOMException('aborted', 'AbortError'));
		form.requestSubmit();
		return { confirm, fetch };
	}

	it('submits the form once the user confirms', async () => {
		const { confirm, fetch } = submit(true);

		await vi.waitFor(() => expect(fetch).toHaveBeenCalledOnce());
		expect(confirm).toHaveBeenCalledExactlyOnceWith('Delete this?');
		expect(String(fetch.mock.calls[0][0])).toContain('?/delete');
	});

	it('does not submit the form when the user cancels', async () => {
		const { confirm, fetch } = submit(false);

		await new Promise((r) => setTimeout(r, 50));
		expect(confirm).toHaveBeenCalledOnce();
		expect(fetch).not.toHaveBeenCalled();
	});
});
