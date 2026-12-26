<script lang="ts">
	import { enhance } from '$app/forms';
	import { enhanceWithConfirm } from '#lib/confirm.js';
	import { page } from '$app/state';
	import type { ActionData, PageData } from './$types';
	import ExperimentNav from '#lib/components/ExperimentNav.svelte';
	import Alert from '#lib/components/Alert.svelte';
	import Card from '#lib/components/Card.svelte';
	import FormField from '#lib/components/FormField.svelte';
	import { resolve } from '$app/paths';
	import { backLink, btnDanger, btnPrimary, btnSecondary, inputClass } from '#lib/styles.js';

	let { data, form }: { data: PageData; form: ActionData } = $props();
	let exp = $derived(data.experiment);
	let session = $derived(data.session);

	let durationMinutes = $derived(
		Math.round((new Date(session.endsAt).getTime() - new Date(session.startsAt).getTime()) / 60000)
	);

	// Absolute URL (origin + base path) so it can be pasted into a calendar app.
	let sessionCalendarUrl = $derived(
		new URL(resolve(`ics/session/${session.publicIcsToken}.ics`), page.url.href).href
	);

	let copied = $state<boolean>(false);

	async function copy() {
		await navigator.clipboard.writeText(sessionCalendarUrl);
		copied = true;
		setTimeout(() => (copied = false), 2000);
	}
</script>

<svelte:head>
	<title>Session — {exp.name}</title>
</svelte:head>

<a href={resolve(`experiments/${exp.id}/sessions`)} class={backLink}>← Sessions</a>

<h1 class="mt-1 text-2xl font-semibold">{session.startsAtLabel}</h1>
<ExperimentNav />
<p class="mt-1 text-sm text-gray-600 dark:text-gray-400">
	{exp.name} ·
	<span
		class={`inline-block rounded px-2 py-0.5 text-xs font-medium ${
			session.status === 'cancelled'
				? 'bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
				: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300'
		}`}
	>
		{session.status}
	</span>
	{#if session.sourceTemplateId}
		<span class="ml-1 text-xs text-gray-500 dark:text-gray-400">(from template)</span>
	{/if}
</p>

{#if form?.saved}
	<Alert variant="success">Saved.</Alert>
{/if}
{#if form?.cancelled}
	<Alert variant="success">Session cancelled.</Alert>
{/if}
{#if form?.bookingCancelled}
	<Alert variant="success">Booking cancelled — the seat is available again.</Alert>
{/if}
{#if form?.error}
	<Alert variant="error">{form.error}</Alert>
{/if}

<section class="mt-8">
	<Card class="p-4">
		<h2 class="font-semibold">Session iCal url</h2>
		<div class="mt-3 flex gap-2">
			<input
				readonly
				value={sessionCalendarUrl}
				class="{inputClass} flex-1 bg-gray-50 font-mono text-xs"
			/>
			<button type="button" onclick={() => copy()} class={btnSecondary}>
				{copied ? 'Copied' : 'Copy'}
			</button>
		</div>
	</Card>
</section>
<section class="mt-8">
	<h2 class="text-lg font-semibold">Bookings</h2>
	<p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
		{data.bookings.length} booking{data.bookings.length === 1 ? '' : 's'} · capacity {session.capacity}
		· minimum {session.minParticipants}
	</p>
	<Card class="mt-3">
		{#if data.bookings.length === 0}
			<p class="px-4 py-8 text-center text-sm text-gray-500 dark:text-gray-400">No bookings yet.</p>
		{:else}
			<table class="w-full text-sm">
				<thead
					class="bg-gray-50 text-left text-xs font-medium text-gray-600 uppercase dark:bg-gray-800 dark:text-gray-400"
				>
					<tr>
						<th class="px-4 py-3">Name</th>
						<th class="px-4 py-3">Email</th>
						<th class="px-4 py-3">Status</th>
						<th class="px-4 py-3"></th>
					</tr>
				</thead>
				<tbody>
					{#each data.bookings as b (b.id)}
						<tr class="border-t border-gray-100 dark:border-gray-800">
							<td class="px-4 py-3">{b.snapshotName}</td>
							<td class="px-4 py-3 font-mono text-xs">{b.snapshotEmail}</td>
							<td class="px-4 py-3">{b.status}</td>
							<td class="px-4 py-3 text-right">
								{#if b.status === 'confirmed'}
									<form method="post" action="?/markAttended" {@attach enhance()} class="inline">
										<input type="hidden" name="bookingId" value={b.id} />
										<button
											class="text-xs text-green-700 hover:text-green-900 dark:text-green-400 dark:hover:text-green-300"
										>
											Mark attended
										</button>
									</form>
									<form method="post" action="?/markNoShow" {@attach enhance()} class="ml-2 inline">
										<input type="hidden" name="bookingId" value={b.id} />
										<button
											class="text-xs text-amber-700 hover:text-amber-900 dark:text-amber-400 dark:hover:text-amber-300"
										>
											No-show
										</button>
									</form>
									<form
										method="post"
										action="?/cancelBooking"
										{@attach enhanceWithConfirm(
											'Cancel this booking? The seat will be freed for others.'
										)}
										class="ml-2 inline"
									>
										<input type="hidden" name="bookingId" value={b.id} />
										<button
											class="text-xs text-red-700 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
										>
											Cancel booking
										</button>
									</form>
								{:else if b.status === 'attended' || b.status === 'no_show'}
									<form
										method="post"
										action="?/unmarkAttendance"
										{@attach enhance()}
										class="inline"
									>
										<input type="hidden" name="bookingId" value={b.id} />
										<button
											class="text-xs text-gray-600 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
										>
											Undo
										</button>
									</form>
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		{/if}
	</Card>
</section>

<section class="mt-10">
	<h2 class="text-lg font-semibold">Edit session</h2>
	<form
		method="post"
		action="?/update"
		{@attach enhance(
			() =>
				async ({ update }) =>
					update({ reset: false })
		)}
		class="mt-4 grid gap-4 sm:grid-cols-2"
	>
		<FormField label="Start time" error={form?.errors?.startsAtLocal}>
			<input
				type="datetime-local"
				name="startsAtLocal"
				required
				value={form?.values?.startsAtLocal ?? session.startsAtInput}
				class={inputClass}
			/>
			<span class="mt-1 text-xs text-gray-500 dark:text-gray-400">Times in {data.clinicTz}</span>
		</FormField>
		<FormField label="Duration (minutes)" error={form?.errors?.durationMinutes}>
			<input
				type="number"
				name="durationMinutes"
				min="1"
				required
				value={form?.values?.durationMinutes ?? durationMinutes}
				class={inputClass}
			/>
		</FormField>
		<FormField label="Max participants" error={form?.errors?.capacity}>
			<input
				type="number"
				name="capacity"
				min="1"
				required
				value={form?.values?.capacity ?? session.capacity}
				class={inputClass}
			/>
		</FormField>
		<FormField label="Min participants" error={form?.errors?.minParticipants}>
			<input
				type="number"
				name="minParticipants"
				min="1"
				required
				value={form?.values?.minParticipants ?? session.minParticipants}
				class={inputClass}
			/>
		</FormField>
		<FormField label="Location" class="sm:col-span-2">
			<textarea name="location" rows="3" class={inputClass}
				>{form?.values?.location ?? session.location}</textarea
			>
		</FormField>
		<FormField label="Notes for participants" class="sm:col-span-2">
			<textarea name="notes" rows="3" class={inputClass}
				>{form?.values?.notes ?? session.notes}</textarea
			>
		</FormField>
		<div class="sm:col-span-2">
			<button type="submit" class={btnPrimary}>Save changes</button>
		</div>
	</form>
</section>

<section
	class="mt-12 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20"
>
	<h3 class="text-sm font-semibold text-red-800 dark:text-red-300">Danger zone</h3>
	<div class="mt-3 flex flex-wrap gap-2">
		{#if session.status !== 'cancelled'}
			<form method="post" action="?/cancel" {@attach enhance()}>
				<button
					type="submit"
					class="rounded-md border border-amber-300 bg-white px-3 py-1.5 text-sm text-amber-700 hover:bg-amber-100 dark:border-amber-700 dark:bg-gray-800 dark:text-amber-400 dark:hover:bg-amber-900/30"
				>
					Cancel session
				</button>
			</form>
		{/if}
		<form
			method="post"
			action="?/delete"
			{@attach enhanceWithConfirm('Delete this session? This cannot be undone.')}
		>
			<button type="submit" class={btnDanger}>Delete session</button>
		</form>
	</div>
</section>
