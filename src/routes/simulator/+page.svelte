<script lang="ts">
	import Chart from '$lib/components/Chart.svelte';
	import StatCard from '$lib/components/StatCard.svelte';
	import { strategyTemplates, type Strategy } from '$lib/data/strategies';
	import { runBacktest, userStrategies, type SimulationResult } from '$lib/stores/app';

	let selectedStrategy = $state<Strategy>(strategyTemplates[0]);
	let initialAmount = $state(10000);
	let simulationDays = $state(90);
	let result = $state<SimulationResult | null>(null);
	let running = $state(false);

	function simulate() {
		running = true;
		// Simulate a brief delay for UX
		setTimeout(() => {
			result = runBacktest(selectedStrategy, initialAmount, simulationDays);
			running = false;
		}, 800);
	}

	// Auto-run on load
	$effect(() => {
		simulate();
	});

	let chartLabels = $derived(result?.dates.map(d => d.slice(5)) ?? []);
	let chartDatasets = $derived(result ? [
		{
			label: selectedStrategy.name,
			data: result.values,
			borderColor: '#00d4aa',
			backgroundColor: 'rgba(0, 212, 170, 0.05)',
			fill: true,
			tension: 0.4,
			borderWidth: 2,
			pointRadius: 0,
			pointHitRadius: 10,
		},
		{
			label: 'TON Staking (Benchmark)',
			data: result.benchmark,
			borderColor: '#5a657a',
			backgroundColor: 'transparent',
			borderDash: [5, 5],
			tension: 0.4,
			borderWidth: 1.5,
			pointRadius: 0,
			pointHitRadius: 10,
		}
	] : []);

	// Drawdown chart
	let drawdownData = $derived(() => {
		if (!result) return [];
		let peak = result.values[0];
		return result.values.map(v => {
			if (v > peak) peak = v;
			return ((v - peak) / peak) * 100;
		});
	});

	let drawdownDatasets = $derived([{
		label: 'Drawdown %',
		data: drawdownData(),
		borderColor: '#ff4757',
		backgroundColor: 'rgba(255, 71, 87, 0.1)',
		fill: true,
		tension: 0.4,
		borderWidth: 1.5,
		pointRadius: 0,
	}]);

	// Monthly returns
	let monthlyReturns = $derived(() => {
		if (!result || result.values.length < 30) return [];
		const months: { label: string; ret: number }[] = [];
		for (let i = 0; i < result.values.length - 1; i += 30) {
			const end = Math.min(i + 30, result.values.length - 1);
			const ret = ((result.values[end] - result.values[i]) / result.values[i]) * 100;
			months.push({ label: result.dates[i]?.slice(0, 7) || `M${months.length + 1}`, ret });
		}
		return months;
	});
</script>

<div class="simulator-page">
	<div class="page-header animate-fadeUp">
		<div>
			<h1>🔬 Portfolio Simulator</h1>
			<p>Backtest strategies against historical data and analyze risk-adjusted returns.</p>
		</div>
	</div>

	<!-- Controls -->
	<div class="sim-controls animate-fadeUp delay-1">
		<div class="control-group">
			<label>Strategy</label>
			<select bind:value={selectedStrategy} onchange={simulate}>
				{#each $userStrategies as strat}
					<option value={strat}>{strat.name}</option>
				{/each}
			</select>
		</div>
		<div class="control-group">
			<label>Initial Investment</label>
			<div class="input-with-unit">
				<span>$</span>
				<input type="number" bind:value={initialAmount} onchange={simulate} min="100" step="1000" />
			</div>
		</div>
		<div class="control-group">
			<label>Timeframe</label>
			<div class="timeframe-btns">
				{#each [30, 60, 90, 180, 365] as days}
					<button
						class="tf-btn"
						class:active={simulationDays === days}
						onclick={() => { simulationDays = days; simulate(); }}
					>
						{days}d
					</button>
				{/each}
			</div>
		</div>
		<button class="btn btn-primary run-btn" onclick={simulate} disabled={running}>
			{running ? '⏳ Simulating...' : '▶ Run Simulation'}
		</button>
	</div>

	{#if result}
		<!-- Results stats -->
		<div class="grid-stats animate-fadeUp delay-2">
			<StatCard
				label="Final Value"
				value={'$' + result.values[result.values.length - 1].toLocaleString(undefined, { maximumFractionDigits: 0 })}
				change={'$' + (result.values[result.values.length - 1] - initialAmount).toLocaleString(undefined, { maximumFractionDigits: 0 }) + ' profit'}
				icon="💰"
				positive={result.totalReturn > 0}
				delay={0}
			/>
			<StatCard
				label="Total Return"
				value={result.totalReturn.toFixed(1) + '%'}
				icon="📈"
				positive={result.totalReturn > 0}
				delay={1}
			/>
			<StatCard
				label="Max Drawdown"
				value={result.maxDrawdown.toFixed(1) + '%'}
				icon="📉"
				positive={false}
				delay={2}
			/>
			<StatCard
				label="Sharpe Ratio"
				value={result.sharpeRatio.toFixed(2)}
				icon="⚖️"
				positive={result.sharpeRatio > 1}
				delay={3}
			/>
			<StatCard
				label="Volatility"
				value={result.volatility.toFixed(1) + '%'}
				icon="🌊"
				positive={result.volatility < 30}
				delay={4}
			/>
			<StatCard
				label="Risk Rating"
				value={selectedStrategy.risk}
				icon="🛡️"
				delay={5}
			/>
		</div>

		<!-- Charts -->
		<div class="sim-charts animate-fadeUp delay-3">
			<div class="card sim-chart-card">
				<h3>Portfolio Performance vs Benchmark</h3>
				<Chart
					labels={chartLabels}
					datasets={chartDatasets}
					height="350px"
					options={{
						scales: {
							y: { ticks: { callback: (v: number) => '$' + v.toLocaleString() } }
						}
					}}
				/>
			</div>
		</div>

		<div class="sim-charts-row animate-fadeUp delay-4">
			<div class="card sim-chart-card">
				<h3>Drawdown Analysis</h3>
				<Chart
					labels={chartLabels}
					datasets={drawdownDatasets}
					height="220px"
					options={{
						scales: {
							y: { ticks: { callback: (v: number) => v.toFixed(1) + '%' } }
						}
					}}
				/>
			</div>
			<div class="card sim-chart-card">
				<h3>Monthly Returns</h3>
				<Chart
					type="bar"
					labels={monthlyReturns().map(m => m.label)}
					datasets={[{
						label: 'Return %',
						data: monthlyReturns().map(m => m.ret),
						backgroundColor: monthlyReturns().map(m => m.ret >= 0 ? 'rgba(0, 212, 170, 0.7)' : 'rgba(255, 71, 87, 0.7)'),
						borderRadius: 4,
						borderSkipped: false,
					}]}
					height="220px"
					options={{
						scales: {
							y: { ticks: { callback: (v: number) => v.toFixed(1) + '%' } }
						}
					}}
				/>
			</div>
		</div>

		<!-- Strategy details -->
		<div class="strat-details card animate-fadeUp delay-5">
			<h3>Strategy Details</h3>
			<div class="strat-info-grid">
				<div class="si">
					<span class="si-label">Name</span>
					<span class="si-value">{selectedStrategy.name}</span>
				</div>
				<div class="si">
					<span class="si-label">Expected APY</span>
					<span class="si-value" style="color: var(--accent-primary)">{selectedStrategy.expectedApy}%</span>
				</div>
				<div class="si">
					<span class="si-label">Risk Level</span>
					<span class="si-value">{selectedStrategy.risk}</span>
				</div>
				<div class="si">
					<span class="si-label">Components</span>
					<span class="si-value">{selectedStrategy.nodes.length} nodes</span>
				</div>
			</div>
			<p class="strat-desc">{selectedStrategy.description}</p>
		</div>
	{/if}
</div>

<style>
	.simulator-page { display: flex; flex-direction: column; gap: 1.5rem; }

	.page-header h1 { font-size: 1.75rem; font-weight: 800; letter-spacing: -0.02em; }
	.page-header p { color: var(--text-secondary); margin-top: 0.375rem; font-size: 0.9rem; }

	/* Controls */
	.sim-controls {
		display: flex;
		align-items: flex-end;
		gap: 1rem;
		flex-wrap: wrap;
		background: var(--bg-card);
		border: 1px solid var(--border-secondary);
		border-radius: var(--radius-md);
		padding: 1.25rem;
	}
	.control-group { display: flex; flex-direction: column; gap: 0.375rem; }
	.control-group label {
		font-size: 0.7rem;
		color: var(--text-tertiary);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		font-weight: 600;
	}
	.control-group select, .control-group input {
		background: var(--bg-tertiary);
		border: 1px solid var(--border-secondary);
		border-radius: var(--radius-sm);
		padding: 0.5rem 0.75rem;
		color: var(--text-primary);
		font-family: var(--font-display);
		font-size: 0.85rem;
		outline: none;
		transition: border-color var(--transition-fast);
	}
	.control-group select:focus, .control-group input:focus {
		border-color: var(--accent-primary);
	}
	.control-group select { min-width: 200px; }
	.control-group select option { background: var(--bg-secondary); }
	.input-with-unit {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		background: var(--bg-tertiary);
		border: 1px solid var(--border-secondary);
		border-radius: var(--radius-sm);
		padding: 0 0.75rem;
	}
	.input-with-unit span { color: var(--text-tertiary); font-size: 0.9rem; }
	.input-with-unit input {
		border: none !important;
		background: transparent !important;
		padding: 0.5rem 0.25rem !important;
		width: 100px;
	}
	.timeframe-btns { display: flex; gap: 0.25rem; }
	.tf-btn {
		padding: 0.5rem 0.75rem;
		background: var(--bg-tertiary);
		border: 1px solid var(--border-secondary);
		border-radius: var(--radius-sm);
		color: var(--text-secondary);
		font-family: var(--font-mono);
		font-size: 0.8rem;
		font-weight: 500;
		cursor: pointer;
		transition: all var(--transition-fast);
	}
	.tf-btn:hover { border-color: var(--text-tertiary); color: var(--text-primary); }
	.tf-btn.active {
		background: rgba(0, 212, 170, 0.1);
		border-color: var(--accent-primary);
		color: var(--accent-primary);
	}
	.run-btn { margin-left: auto; }

	/* Charts */
	.sim-charts { display: flex; gap: 1rem; }
	.sim-chart-card h3 {
		font-size: 0.9rem;
		font-weight: 600;
		color: var(--text-secondary);
		margin-bottom: 1rem;
	}
	.sim-charts-row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
	}

	/* Strategy details */
	.strat-details h3 {
		font-size: 0.9rem;
		font-weight: 600;
		color: var(--text-secondary);
		margin-bottom: 1rem;
	}
	.strat-info-grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.75rem;
		margin-bottom: 1rem;
	}
	.si {
		background: var(--bg-tertiary);
		border-radius: var(--radius-sm);
		padding: 0.75rem;
	}
	.si-label {
		display: block;
		font-size: 0.65rem;
		color: var(--text-tertiary);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		font-weight: 600;
		margin-bottom: 0.25rem;
	}
	.si-value {
		font-family: var(--font-mono);
		font-weight: 700;
		font-size: 0.95rem;
	}
	.strat-desc {
		font-size: 0.85rem;
		color: var(--text-secondary);
		line-height: 1.5;
	}

	@media (max-width: 768px) {
		.sim-controls { flex-direction: column; align-items: stretch; }
		.run-btn { margin-left: 0; }
		.sim-charts-row { grid-template-columns: 1fr; }
		.strat-info-grid { grid-template-columns: repeat(2, 1fr); }
	}
</style>
