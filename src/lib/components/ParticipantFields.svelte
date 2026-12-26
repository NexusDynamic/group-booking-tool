<script lang="ts">
	import type { RequiredField } from '#lib/schemas/experiment.js';
	import { resolve } from '$app/paths';
	import { inputClass } from '#lib/styles.js';

	interface Props {
		requiredFields: RequiredField[];
		values?: Record<string, string>;
		errors?: Record<string, string>;
		privacyPolicyUrl?: string;
	}

	let { requiredFields, values, errors, privacyPolicyUrl }: Props = $props();

	// Link to the experiment's own privacy policy when the researcher has set an
	// absolute http(s) URL; otherwise fall back to the built-in privacy page.
	const privacyHref = $derived(
		privacyPolicyUrl && /^https?:\/\//i.test(privacyPolicyUrl)
			? privacyPolicyUrl
			: resolve('/privacy')
	);
</script>

<label class="block">
	<span class="text-sm text-gray-700 dark:text-gray-300">Name</span>
	<input name="name" required value={values?.name ?? ''} class={inputClass} />
	{#if errors?.name}
		<p class="mt-1 text-sm text-red-600 dark:text-red-400">{errors.name}</p>
	{/if}
</label>

<label class="block">
	<span class="text-sm text-gray-700 dark:text-gray-300">Email</span>
	<input type="email" name="email" required value={values?.email ?? ''} class={inputClass} />
	{#if errors?.email}
		<p class="mt-1 text-sm text-red-600 dark:text-red-400">{errors.email}</p>
	{/if}
</label>

{#each requiredFields as f (f.key)}
	<label class="block">
		<span class="text-sm text-gray-700 dark:text-gray-300">
			{f.label}{#if f.required}<span class="ml-0.5 text-red-600 dark:text-red-400">*</span>{/if}
		</span>
		{#if f.type === 'checkbox'}
			<input
				type="checkbox"
				name={`field_${f.key}`}
				checked={values?.[`field_${f.key}`] === 'on'}
				class="mt-1 h-4 w-4"
			/>
		{:else if f.type === 'number'}
			<input
				type="number"
				name={`field_${f.key}`}
				required={f.required}
				value={values?.[`field_${f.key}`] ?? ''}
				class={inputClass}
			/>
		{:else if f.type === 'email'}
			<input
				type="email"
				name={`field_${f.key}`}
				required={f.required}
				value={values?.[`field_${f.key}`] ?? ''}
				class={inputClass}
			/>
		{:else}
			<input
				type="text"
				name={`field_${f.key}`}
				required={f.required}
				value={values?.[`field_${f.key}`] ?? ''}
				class={inputClass}
			/>
		{/if}
		{#if errors?.[`field_${f.key}`]}
			<p class="mt-1 text-sm text-red-600 dark:text-red-400">{errors[`field_${f.key}`]}</p>
		{/if}
	</label>
{/each}

<label class="flex items-start gap-2">
	<input
		type="checkbox"
		name="consent"
		required
		checked={values?.consent === 'on'}
		class="mt-1 h-4 w-4 shrink-0"
	/>
	<span class="text-sm text-gray-700 dark:text-gray-300">
		I have read and acknowledge the
		<!-- eslint-disable svelte/no-navigation-without-resolve -- may be an external URL -->
		<a
			href={privacyHref}
			target="_blank"
			rel="noopener noreferrer"
			class="underline hover:text-gray-900 dark:hover:text-gray-100"
		>
			privacy notice
		</a>.
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</span>
</label>
{#if errors?.consent}
	<p class="mt-1 text-sm text-red-600 dark:text-red-400">{errors.consent}</p>
{/if}
