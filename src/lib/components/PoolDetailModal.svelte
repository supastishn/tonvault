<script lang="ts">
	import Chart from './Chart.svelte';
	import { getHistory, formatTVL, formatNumber, formatPercent, getRiskColor, type Pool } from '$lib/data/protocols';

	let {
		pool = null as (Pool & { protocol: string; protocolLogo: string }) | null,
		onclose = () => {}
	} = $props();

	let histData = $derived(pool ? getHistory(pool.id) : []);
	let activeTab = $state<'apy' | 'tvl' | 'volume'>('apy');

	let chartLabels = $derived(histData.map(d => d.date.slice(5)));
	let chartDatasets = $derived(() => {
		if (activeTab === 'apy') return [{
			label: 'APY %',
			data: histData.map(d => d.apy),
			borderColor: '#00d4aa',
			backgroundColor: 'rgba(0, 212, 170, 0.08)',
			fill: true,
			tension: 0.4,
			borderWidth: 2,
			pointRadius: 0,
			pointHitRadius: 10,
		}];
		if (activeTab === 'tvl') return [{
			label: 'TVL',
			data: histData.map(d => d.tvl),
			borderColor: '#0ea5e9',
			backgroundColor: 'rgba(14, 165, 233, 0.08)',
			fill: true,
			tension: 0.4,
			borderWidth: 2,
			pointRadius: 0,
			pointHitRadius: 10,
		}];
		return [{
			label: 'Volume',
			data: histData.map(d => d.volume),
			borderColor: '#7c5cfc',
			backgroundColor: 'rgba(124, 92, 252, 0.3)',
			borderWidth: 0,
			type: 'bar' as const,
			borderRadius: 4,
		}];
	});
</script>

{#if pool}
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div class="modal-backdrop" onclick={onclose}>
		<div class="modal" onclick={(e) => e.stopPropagation()}>
			<div class="modal-header">
				<div class="modal-title-row">
					<span class="modal-proto-logo">{pool.protocolLogo}</span>
					<div>
						<h2>{pool.name}</h2>
						<span class="modal-proto-name">{pool.protocol}</span>
					</div>
				</div>
				<button class="modal-close" onclick={onclose}>✕</button>
			</div>

			<div class="modal-stats">
				<div class="ms">
					<span class="ms-label">APY</span>
					<span class="ms-value" style="color: var(--accent-primary)">{pool.apy.toFixed(1)}%</span>
					<div class="ms-breakdown">
						<span>Base: {pool.apyBase.toFixed(1)}%</span>
						{#if pool.apyReward > 0}
							<span>Reward: +{pool.apyReward.toFixed(1)}%</span>
						{/if}
					</div>
				</div>
				<div class="ms">
					<span class="ms-label">TVL</span>
					<span class="ms-value">{formatTVL(pool.tvl)}</span>
				</div>
				<div class="ms">
					<span class="ms-label">24h Volume</span>
					<span class="ms-value">{formatTVL(pool.volume24h)}</span>
				</div>
				<div class="ms">
					<span class="ms-label">Risk</span>
					<span class="ms-value" style="color: {getRiskColor(pool.risk)}">{pool.risk}</span>
					<div class="risk-bar">
						<div class="risk-fill" style="width: {pool.riskScore * 10}%; background: {getRiskColor(pool.risk)}"></div>
					</div>
				</div>
				<div class="ms">
					<span class="ms-label">24h Fees</span>
					<span class="ms-value">{formatTVL(pool.fees24h)}</span>
				</div>
				<div class="ms">
					<span class="ms-label">7d IL</span>
					<span class="ms-value" style="color: {pool.il7d === 0 ? 'var(--text-secondary)' : 'var(--accent-danger)'}">
						{pool.il7d === 0 ? 'N/A' : pool.il7d.toFixed(2) + '%'}
					</span>
				</div>
			</div>

			<div class="chart-section">
				<div class="chart-tabs">
					<button class="chart-tab" class:active={activeTab === 'apy'} onclick={() => activeTab = 'apy'}>APY History</button>
					<button class="chart-tab" class:active={activeTab === 'tvl'} onclick={() => activeTab = 'tvl'}>TVL History</button>
					<button class="chart-tab" class:active={activeTab === 'volume'} onclick={() => activeTab = 'volume'}>Volume</button>
				</div>
				<Chart labels={chartLabels} datasets={chartDatasets()} height="250px" />
			</div>

			<div class="modal-actions">
				<button class="btn btn-primary">Deposit Liquidity</button>
				<button class="btn btn-secondary">Add to Strategy</button>
			</div>
		</div>
	</div>
{/if}

<style>
	.modal-backdrop {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.7);
		backdrop-filter: blur(4px);
		z-index: 100;
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 1rem;
		animation: fadeIn 0.2s ease;
	}
	.modal {
		background: var(--bg-secondary);
		border: 1px solid var(--border-primary);
		border-radius: var(--radius-lg);
		padding: 1.5rem;
		max-width: 720px;
		width: 100%;
		max-height: 90vh;
		overflow-y: auto;
		animation: fadeUp 0.3s ease;
	}
	.modal-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		margin-bottom: 1.5rem;
	}
	.modal-title-row {
		display: flex;
		align-items: center;
		gap: 0.75rem;
	}
	.modal-proto-logo {
		font-size: 2rem;
	}
	.modal-title-row h2 {
		font-size: 1.25rem;
		font-weight: 700;
	}
	.modal-proto-name {
		font-size: 0.8rem;
		color: var(--text-tertiary);
	}
	.modal-close {
		background: var(--bg-tertiary);
		border: 1px solid var(--border-secondary);
		color: var(--text-secondary);
		width: 32px;
		height: 32px;
		border-radius: 8px;
		cursor: pointer;
		font-size: 0.9rem;
		display: flex;
		align-items: center;
		justify-content: center;
		transition: all var(--transition-fast);
	}
	.modal-close:hover { color: var(--text-primary); border-color: var(--accent-danger); }

	.modal-stats {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 1rem;
		margin-bottom: 1.5rem;
	}
	.ms {
		background: var(--bg-tertiary);
		border-radius: var(--radius-sm);
		padding: 0.875rem;
	}
	.ms-label {
		display: block;
		font-size: 0.7rem;
		color: var(--text-tertiary);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		font-weight: 600;
		margin-bottom: 0.25rem;
	}
	.ms-value {
		font-family: var(--font-mono);
		font-size: 1.1rem;
		font-weight: 700;
	}
	.ms-breakdown {
		display: flex;
		gap: 0.5rem;
		margin-top: 0.25rem;
		font-size: 0.7rem;
		color: var(--text-tertiary);
	}
	.risk-bar {
		margin-top: 0.375rem;
		height: 4px;
		background: var(--bg-card);
		border-radius: 2px;
		overflow: hidden;
	}
	.risk-fill {
		height: 100%;
		border-radius: 2px;
		transition: width 0.5s ease;
	}

	.chart-section { margin-bottom: 1.5rem; }
	.chart-tabs {
		display: flex;
		gap: 0.25rem;
		margin-bottom: 1rem;
		background: var(--bg-tertiary);
		padding: 0.25rem;
		border-radius: var(--radius-sm);
		width: fit-content;
	}
	.chart-tab {
		padding: 0.375rem 0.875rem;
		border: none;
		background: transparent;
		color: var(--text-secondary);
		font-family: var(--font-display);
		font-size: 0.8rem;
		font-weight: 500;
		border-radius: 6px;
		cursor: pointer;
		transition: all var(--transition-fast);
	}
	.chart-tab.active {
		background: var(--bg-card);
		color: var(--accent-primary);
	}
	.chart-tab:hover:not(.active) { color: var(--text-primary); }

	.modal-actions {
		display: flex;
		gap: 0.75rem;
	}

	@media (max-width: 600px) {
		.modal-stats { grid-template-columns: repeat(2, 1fr); }
	}
</style>
