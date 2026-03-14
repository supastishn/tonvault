<script lang="ts">
	let {
		label = '',
		value = '',
		change = '',
		icon = '',
		positive = true,
		delay = 0
	} = $props();
</script>

<div class="stat-card animate-fadeUp" style="animation-delay: {delay * 0.06}s">
	<div class="stat-header">
		<span class="stat-icon">{icon}</span>
		<span class="stat-label">{label}</span>
	</div>
	<div class="stat-value">{value}</div>
	{#if change}
		<div class="stat-change" class:positive class:negative={!positive}>
			{positive ? '▲' : '▼'} {change}
		</div>
	{/if}
</div>

<style>
	.stat-card {
		background: var(--bg-card);
		border: 1px solid var(--border-secondary);
		border-radius: var(--radius-md);
		padding: 1.25rem;
		transition: all var(--transition-normal);
	}
	.stat-card:hover {
		border-color: var(--border-glow);
		box-shadow: var(--shadow-glow);
		transform: translateY(-2px);
	}
	.stat-header {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-bottom: 0.75rem;
	}
	.stat-icon {
		font-size: 1.25rem;
	}
	.stat-label {
		font-size: 0.75rem;
		color: var(--text-secondary);
		text-transform: uppercase;
		letter-spacing: 0.06em;
		font-weight: 600;
	}
	.stat-value {
		font-size: 1.5rem;
		font-weight: 800;
		letter-spacing: -0.02em;
		font-family: var(--font-mono);
	}
	.stat-change {
		margin-top: 0.375rem;
		font-size: 0.75rem;
		font-weight: 600;
	}
	.positive { color: var(--accent-success); }
	.negative { color: var(--accent-danger); }
</style>
