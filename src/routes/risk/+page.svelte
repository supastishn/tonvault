<script lang="ts">
	import Chart from '$lib/components/Chart.svelte';
	import { protocols, getAllPools, formatTVL, getRiskColor } from '$lib/data/protocols';

	// IL Calculator state
	let ilTokenAPrice = $state(3.20);
	let ilTokenBPrice = $state(1.00);
	let ilTokenANew = $state(3.20);
	let ilTokenBNew = $state(1.00);
	let ilDepositValue = $state(1000);

	let ilResult = $derived(() => {
		const priceRatioOld = ilTokenAPrice / ilTokenBPrice;
		const priceRatioNew = ilTokenANew / ilTokenBNew;
		const ratio = priceRatioNew / priceRatioOld;
		const il = 2 * Math.sqrt(ratio) / (1 + ratio) - 1;
		const holdValue = ilDepositValue * (1 + (ilTokenANew - ilTokenAPrice) / ilTokenAPrice + (ilTokenBNew - ilTokenBPrice) / ilTokenBPrice) / 2;
		const lpValue = ilDepositValue * (1 + il);
		return {
			ilPercent: il * 100,
			holdValue: holdValue,
			lpValue: lpValue,
			ilDollar: holdValue - lpValue
		};
	});

	// IL chart - show IL at different price ratios
	let ilChartData = $derived(() => {
		const points: { ratio: string; il: number }[] = [];
		for (let mult = 0.1; mult <= 5; mult += 0.1) {
			const ratio = mult;
			const il = (2 * Math.sqrt(ratio) / (1 + ratio) - 1) * 100;
			points.push({ ratio: mult.toFixed(1) + 'x', il: Math.abs(il) });
		}
		return points;
	});

	// Gas estimator
	let gasAction = $state('swap');
	const gasEstimates: Record<string, { gas: number; usd: number; description: string }> = {
		swap: { gas: 0.05, usd: 0.16, description: 'Token swap on DEX' },
		addLiquidity: { gas: 0.08, usd: 0.26, description: 'Add liquidity to pool' },
		removeLiquidity: { gas: 0.07, usd: 0.22, description: 'Remove liquidity from pool' },
		stake: { gas: 0.04, usd: 0.13, description: 'Stake tokens' },
		unstake: { gas: 0.04, usd: 0.13, description: 'Unstake tokens' },
		supply: { gas: 0.06, usd: 0.19, description: 'Supply to lending protocol' },
		borrow: { gas: 0.07, usd: 0.22, description: 'Borrow from lending protocol' },
		claimRewards: { gas: 0.03, usd: 0.10, description: 'Claim pending rewards' },
		transfer: { gas: 0.01, usd: 0.03, description: 'Simple TON transfer' },
	};

	// Risk matrix
	const allPools = getAllPools();
	let riskPools = $derived(allPools.sort((a, b) => a.riskScore - b.riskScore));

	// Protocol risk scores
	const protocolRisks = [
		{ name: 'TON Stakers', score: 15, audit: 'Certik', tvl: '$312M', age: '18 months', issues: 0 },
		{ name: 'Bemo', score: 20, audit: 'Halborn', tvl: '$189M', age: '14 months', issues: 0 },
		{ name: 'STON.fi', score: 25, audit: 'Certik + Trail of Bits', tvl: '$284M', age: '24 months', issues: 1 },
		{ name: 'DeDust.io', score: 30, audit: 'Certik', tvl: '$198M', age: '20 months', issues: 2 },
		{ name: 'Evaa Protocol', score: 35, audit: 'Halborn', tvl: '$156M', age: '12 months', issues: 1 },
		{ name: 'Storm Trade', score: 55, audit: 'Pending', tvl: '$67M', age: '8 months', issues: 3 },
	];
</script>

<div class="risk-page">
	<div class="page-header animate-fadeUp">
		<div>
			<h1>🛡️ Risk Assessment Tools</h1>
			<p>Analyze impermanent loss, estimate gas costs, and evaluate protocol risks across TON DeFi.</p>
		</div>
	</div>

	<!-- IL Calculator -->
	<section class="section animate-fadeUp delay-1">
		<h2 class="section-title">Impermanent Loss Calculator</h2>
		<div class="il-layout">
			<div class="il-inputs card">
				<h3>Token Prices</h3>
				<div class="il-row">
					<div class="il-col">
						<h4>Initial Prices</h4>
						<div class="field">
							<label>Token A (TON)</label>
							<div class="input-dollar">
								<span>$</span>
								<input type="number" bind:value={ilTokenAPrice} step="0.1" min="0.01" />
							</div>
						</div>
						<div class="field">
							<label>Token B (USDT)</label>
							<div class="input-dollar">
								<span>$</span>
								<input type="number" bind:value={ilTokenBPrice} step="0.1" min="0.01" />
							</div>
						</div>
					</div>
					<div class="il-arrow">→</div>
					<div class="il-col">
						<h4>Current Prices</h4>
						<div class="field">
							<label>Token A (TON)</label>
							<div class="input-dollar">
								<span>$</span>
								<input type="number" bind:value={ilTokenANew} step="0.1" min="0.01" />
							</div>
						</div>
						<div class="field">
							<label>Token B (USDT)</label>
							<div class="input-dollar">
								<span>$</span>
								<input type="number" bind:value={ilTokenBNew} step="0.1" min="0.01" />
							</div>
						</div>
					</div>
				</div>
				<div class="field">
					<label>Deposit Value</label>
					<div class="input-dollar">
						<span>$</span>
						<input type="number" bind:value={ilDepositValue} step="100" min="1" />
					</div>
				</div>
			</div>

			<div class="il-results">
				<div class="il-result-card" class:negative={ilResult().ilPercent < -1}>
					<span class="ilr-label">Impermanent Loss</span>
					<span class="ilr-value" style="color: {ilResult().ilPercent < -0.5 ? 'var(--accent-danger)' : 'var(--accent-success)'}">
						{ilResult().ilPercent.toFixed(2)}%
					</span>
				</div>
				<div class="il-result-card">
					<span class="ilr-label">HODL Value</span>
					<span class="ilr-value">${ilResult().holdValue.toFixed(2)}</span>
				</div>
				<div class="il-result-card">
					<span class="ilr-label">LP Value</span>
					<span class="ilr-value">${ilResult().lpValue.toFixed(2)}</span>
				</div>
				<div class="il-result-card">
					<span class="ilr-label">IL Cost</span>
					<span class="ilr-value" style="color: var(--accent-danger)">
						-${Math.abs(ilResult().ilDollar).toFixed(2)}
					</span>
				</div>
			</div>
		</div>

		<div class="card il-chart-card animate-fadeUp delay-2">
			<h3>Impermanent Loss vs Price Change</h3>
			<Chart
				labels={ilChartData().map(d => d.ratio)}
				datasets={[{
					label: 'Impermanent Loss %',
					data: ilChartData().map(d => d.il),
					borderColor: '#ff4757',
					backgroundColor: 'rgba(255, 71, 87, 0.08)',
					fill: true,
					tension: 0.4,
					borderWidth: 2,
					pointRadius: 0,
					pointHitRadius: 10,
				}]}
				height="250px"
				options={{
					scales: {
						x: { title: { display: true, text: 'Price Ratio Change', color: '#5a657a', font: { family: 'Outfit' } } },
						y: { title: { display: true, text: 'IL %', color: '#5a657a', font: { family: 'Outfit' } }, ticks: { callback: (v: number) => v.toFixed(1) + '%' } }
					}
				}}
			/>
		</div>
	</section>

	<!-- Gas Estimator -->
	<section class="section animate-fadeUp delay-3">
		<h2 class="section-title">⛽ Gas Cost Estimator</h2>
		<div class="gas-layout">
			<div class="gas-actions">
				{#each Object.entries(gasEstimates) as [action, data]}
					<button
						class="gas-action-btn"
						class:active={gasAction === action}
						onclick={() => gasAction = action}
					>
						<span class="ga-name">{action.replace(/([A-Z])/g, ' $1').trim()}</span>
						<span class="ga-cost">{data.gas} TON</span>
					</button>
				{/each}
			</div>
			<div class="gas-detail card">
				<div class="gas-main">
					<span class="gas-label">Estimated Gas Cost</span>
					<div class="gas-values">
						<span class="gas-ton">{gasEstimates[gasAction].gas} TON</span>
						<span class="gas-usd">≈ ${gasEstimates[gasAction].usd}</span>
					</div>
				</div>
				<p class="gas-desc">{gasEstimates[gasAction].description}</p>
				<div class="gas-comparison">
					<div class="gc-item">
						<span>vs Ethereum</span>
						<span class="gc-savings" style="color: var(--accent-success)">~99% cheaper</span>
					</div>
					<div class="gc-item">
						<span>vs Solana</span>
						<span class="gc-savings" style="color: var(--accent-primary)">~similar</span>
					</div>
					<div class="gc-item">
						<span>vs BSC</span>
						<span class="gc-savings" style="color: var(--accent-success)">~90% cheaper</span>
					</div>
				</div>
			</div>
		</div>
	</section>

	<!-- Protocol Risk Matrix -->
	<section class="section animate-fadeUp delay-4">
		<h2 class="section-title">📋 Protocol Risk Matrix</h2>
		<div class="table-container">
			<table>
				<thead>
					<tr>
						<th>Protocol</th>
						<th>Risk Score</th>
						<th>Audit</th>
						<th>TVL</th>
						<th>Age</th>
						<th class="hide-mobile">Known Issues</th>
						<th>Rating</th>
					</tr>
				</thead>
				<tbody>
					{#each protocolRisks as proto}
						<tr>
							<td><span style="font-weight: 600">{proto.name}</span></td>
							<td>
								<div class="risk-score-bar">
									<div class="rsb-fill" style="width: {proto.score}%; background: {proto.score < 30 ? '#00d4aa' : proto.score < 50 ? '#f0b429' : '#ff4757'}"></div>
									<span class="rsb-label">{proto.score}/100</span>
								</div>
							</td>
							<td><span style="color: var(--accent-secondary); font-size: 0.8rem">{proto.audit}</span></td>
							<td><span class="mono">{proto.tvl}</span></td>
							<td><span style="color: var(--text-secondary)">{proto.age}</span></td>
							<td class="hide-mobile">
								<span style="color: {proto.issues === 0 ? 'var(--accent-success)' : 'var(--accent-warning)'}">
									{proto.issues === 0 ? 'None' : proto.issues + ' minor'}
								</span>
							</td>
							<td>
								<span class="risk-badge" style="color: {proto.score < 30 ? '#00d4aa' : proto.score < 50 ? '#f0b429' : '#ff4757'}; background: {proto.score < 30 ? '#00d4aa' : proto.score < 50 ? '#f0b429' : '#ff4757'}15">
									{proto.score < 30 ? 'Safe' : proto.score < 50 ? 'Moderate' : 'Caution'}
								</span>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>

	<!-- Pool risk scatter -->
	<section class="section animate-fadeUp delay-5">
		<h2 class="section-title">Risk vs Reward Map</h2>
		<div class="card">
			<Chart
				type="scatter"
				datasets={[{
					label: 'Pools',
					data: allPools.map(p => ({ x: p.riskScore, y: p.apy })),
					backgroundColor: allPools.map(p => getRiskColor(p.risk)),
					borderColor: 'transparent',
					pointRadius: 8,
					pointHoverRadius: 12,
				}]}
				height="350px"
				options={{
					scales: {
						x: {
							title: { display: true, text: 'Risk Score (1-10)', color: '#5a657a', font: { family: 'Outfit' } },
							min: 0, max: 10
						},
						y: {
							title: { display: true, text: 'APY %', color: '#5a657a', font: { family: 'Outfit' } },
							ticks: { callback: (v: number) => v + '%' }
						}
					},
					plugins: {
						tooltip: {
							callbacks: {
								label: (ctx: any) => {
									const pool = allPools[ctx.dataIndex];
									return `${pool.protocol} ${pool.pair}: ${pool.apy}% APY, Risk ${pool.riskScore}/10`;
								}
							}
						}
					}
				}}
			/>
		</div>
	</section>
</div>

<style>
	.risk-page { display: flex; flex-direction: column; gap: 2rem; }

	.page-header h1 { font-size: 1.75rem; font-weight: 800; letter-spacing: -0.02em; }
	.page-header p { color: var(--text-secondary); margin-top: 0.375rem; font-size: 0.9rem; }

	.section { }
	.section-title { font-size: 1.1rem; font-weight: 700; margin-bottom: 1rem; }

	/* IL Calculator */
	.il-layout {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1rem;
		margin-bottom: 1rem;
	}
	.il-inputs h3 {
		font-size: 0.9rem;
		font-weight: 600;
		color: var(--text-secondary);
		margin-bottom: 1rem;
	}
	.il-row {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-bottom: 1rem;
	}
	.il-col { flex: 1; }
	.il-col h4 {
		font-size: 0.75rem;
		color: var(--text-tertiary);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		font-weight: 600;
		margin-bottom: 0.625rem;
	}
	.il-arrow {
		font-size: 1.5rem;
		color: var(--text-tertiary);
		margin-top: 1.5rem;
	}
	.field { margin-bottom: 0.75rem; }
	.field label {
		display: block;
		font-size: 0.7rem;
		color: var(--text-tertiary);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		font-weight: 600;
		margin-bottom: 0.25rem;
	}
	.input-dollar {
		display: flex;
		align-items: center;
		gap: 0.25rem;
		background: var(--bg-tertiary);
		border: 1px solid var(--border-secondary);
		border-radius: var(--radius-sm);
		padding: 0 0.625rem;
	}
	.input-dollar span { color: var(--text-tertiary); }
	.input-dollar input {
		background: transparent;
		border: none;
		color: var(--text-primary);
		font-family: var(--font-mono);
		font-size: 0.85rem;
		padding: 0.5rem 0.25rem;
		width: 100%;
		outline: none;
	}

	.il-results {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.75rem;
		align-content: center;
	}
	.il-result-card {
		background: var(--bg-card);
		border: 1px solid var(--border-secondary);
		border-radius: var(--radius-md);
		padding: 1.25rem;
		text-align: center;
		transition: all var(--transition-normal);
	}
	.il-result-card:hover {
		border-color: var(--border-glow);
		box-shadow: var(--shadow-glow);
	}
	.ilr-label {
		display: block;
		font-size: 0.7rem;
		color: var(--text-tertiary);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		font-weight: 600;
		margin-bottom: 0.375rem;
	}
	.ilr-value {
		font-family: var(--font-mono);
		font-size: 1.5rem;
		font-weight: 800;
	}

	.il-chart-card h3 {
		font-size: 0.9rem;
		font-weight: 600;
		color: var(--text-secondary);
		margin-bottom: 1rem;
	}

	/* Gas Estimator */
	.gas-layout {
		display: grid;
		grid-template-columns: 280px 1fr;
		gap: 1rem;
	}
	.gas-actions {
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
	}
	.gas-action-btn {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.625rem 0.875rem;
		background: var(--bg-card);
		border: 1px solid var(--border-secondary);
		border-radius: var(--radius-sm);
		color: var(--text-secondary);
		font-family: var(--font-display);
		font-size: 0.825rem;
		cursor: pointer;
		transition: all var(--transition-fast);
		text-transform: capitalize;
	}
	.gas-action-btn:hover { border-color: var(--text-tertiary); color: var(--text-primary); }
	.gas-action-btn.active {
		background: rgba(0, 212, 170, 0.06);
		border-color: var(--accent-primary);
		color: var(--accent-primary);
	}
	.ga-cost {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 600;
	}
	.gas-detail { display: flex; flex-direction: column; gap: 1rem; }
	.gas-main { text-align: center; padding: 1rem 0; }
	.gas-label {
		display: block;
		font-size: 0.7rem;
		color: var(--text-tertiary);
		text-transform: uppercase;
		letter-spacing: 0.06em;
		font-weight: 600;
		margin-bottom: 0.5rem;
	}
	.gas-values {
		display: flex;
		align-items: baseline;
		justify-content: center;
		gap: 0.75rem;
	}
	.gas-ton {
		font-family: var(--font-mono);
		font-size: 2rem;
		font-weight: 800;
		color: var(--accent-primary);
	}
	.gas-usd {
		font-family: var(--font-mono);
		font-size: 1rem;
		color: var(--text-secondary);
	}
	.gas-desc {
		color: var(--text-secondary);
		font-size: 0.85rem;
		text-align: center;
	}
	.gas-comparison {
		display: flex;
		gap: 0.75rem;
		flex-wrap: wrap;
	}
	.gc-item {
		flex: 1;
		min-width: 120px;
		background: var(--bg-tertiary);
		border-radius: var(--radius-sm);
		padding: 0.75rem;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		font-size: 0.8rem;
		color: var(--text-secondary);
	}
	.gc-savings { font-weight: 700; font-size: 0.85rem; }

	/* Risk matrix */
	.risk-score-bar {
		position: relative;
		width: 80px;
		height: 6px;
		background: var(--bg-tertiary);
		border-radius: 3px;
		overflow: hidden;
	}
	.rsb-fill {
		height: 100%;
		border-radius: 3px;
		transition: width 0.5s ease;
	}
	.rsb-label {
		position: absolute;
		right: -40px;
		top: -4px;
		font-family: var(--font-mono);
		font-size: 0.7rem;
		color: var(--text-secondary);
		white-space: nowrap;
	}
	.risk-badge {
		padding: 0.2rem 0.5rem;
		border-radius: 100px;
		font-size: 0.7rem;
		font-weight: 600;
	}

	@media (max-width: 768px) {
		.il-layout { grid-template-columns: 1fr; }
		.il-row { flex-direction: column; }
		.il-arrow { transform: rotate(90deg); }
		.gas-layout { grid-template-columns: 1fr; }
	}
</style>
