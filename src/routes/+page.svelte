<script lang="ts">
	import { onMount } from 'svelte';
	import StatCard from '$lib/components/StatCard.svelte';
	import Chart from '$lib/components/Chart.svelte';
	import PoolDetailModal from '$lib/components/PoolDetailModal.svelte';
	import { protocols, getAllPools, formatTVL, formatNumber, getRiskColor, type Pool } from '$lib/data/protocols';
	import { allPools, sortField, sortDirection, riskFilter, categoryFilter, searchQuery, selectedPool, type SortField } from '$lib/stores/app';

	// Stats
	const totalTVL = protocols.reduce((sum, p) => sum + p.tvl, 0);
	const allPoolsList = getAllPools();
	const avgAPY = allPoolsList.reduce((sum, p) => sum + p.apy, 0) / allPoolsList.length;
	const totalVolume = allPoolsList.reduce((sum, p) => sum + p.volume24h, 0);
	const totalFees = allPoolsList.reduce((sum, p) => sum + p.fees24h, 0);

	// TVL chart
	const tvlLabels = protocols.map(p => p.name);
	const tvlData = protocols.map(p => p.tvl);
	const tvlColors = ['#00d4aa', '#0ea5e9', '#7c5cfc', '#f59e0b', '#ff4757', '#ec4899'];

	// Top pools mini chart
	const topPools = [...allPoolsList].sort((a, b) => b.apy - a.apy).slice(0, 6);

	function handleSort(field: SortField) {
		if ($sortField === field) {
			$sortDirection = $sortDirection === 'desc' ? 'asc' : 'desc';
		} else {
			$sortField = field;
			$sortDirection = 'desc';
		}
	}

	function sortIndicator(field: SortField): string {
		if ($sortField !== field) return '';
		return $sortDirection === 'desc' ? ' ↓' : ' ↑';
	}

	function toggleRisk(risk: string) {
		if ($riskFilter.includes(risk)) {
			$riskFilter = $riskFilter.filter(r => r !== risk);
		} else {
			$riskFilter = [...$riskFilter, risk];
		}
	}

	function toggleCategory(cat: string) {
		if ($categoryFilter.includes(cat)) {
			$categoryFilter = $categoryFilter.filter(c => c !== cat);
		} else {
			$categoryFilter = [...$categoryFilter, cat];
		}
	}

	let poolToShow = $state<(Pool & { protocol: string; protocolLogo: string }) | null>(null);
</script>

<div class="dashboard">
	<!-- Hero section -->
	<section class="hero animate-fadeUp">
		<div class="hero-content">
			<div class="hero-badge">
				<span class="hero-badge-dot"></span>
				Live on TON
			</div>
			<h1>Your DeFi Command Center</h1>
			<p class="hero-sub">Aggregate yields, build automated strategies, and optimize returns across the TON ecosystem.</p>
		</div>
		<div class="hero-visual">
			<div class="hero-orb orb-1"></div>
			<div class="hero-orb orb-2"></div>
			<div class="hero-orb orb-3"></div>
		</div>
	</section>

	<!-- Stats row -->
	<section class="stats-section animate-fadeUp delay-2">
		<div class="grid-stats">
			<StatCard label="Total TVL" value={formatTVL(totalTVL)} change="3.2% (7d)" icon="💰" positive={true} delay={0} />
			<StatCard label="Avg APY" value={avgAPY.toFixed(1) + '%'} change="1.8% vs last week" icon="📈" positive={true} delay={1} />
			<StatCard label="24h Volume" value={formatTVL(totalVolume)} change="12.4% (24h)" icon="📊" positive={true} delay={2} />
			<StatCard label="24h Fees" value={formatTVL(totalFees)} change="8.1% (24h)" icon="💎" positive={true} delay={3} />
			<StatCard label="Protocols" value={protocols.length.toString()} icon="🔗" delay={4} />
			<StatCard label="Active Pools" value={allPoolsList.length.toString()} icon="🏊" delay={5} />
		</div>
	</section>

	<!-- Charts row -->
	<section class="charts-section animate-fadeUp delay-3">
		<div class="charts-grid">
			<div class="card chart-card">
				<h3>TVL Distribution by Protocol</h3>
				<Chart
					type="doughnut"
					labels={tvlLabels}
					datasets={[{
						data: tvlData,
						backgroundColor: tvlColors,
						borderColor: 'transparent',
						borderWidth: 0,
						hoverOffset: 8
					}]}
					options={{
						cutout: '68%',
						scales: { x: { display: false }, y: { display: false } },
						plugins: {
							legend: { display: true, position: 'right', labels: { color: '#8b95a5', font: { family: 'Outfit', size: 11 }, padding: 12, usePointStyle: true } }
						}
					}}
					height="260px"
				/>
			</div>
			<div class="card chart-card">
				<h3>Top Yield Opportunities</h3>
				<Chart
					type="bar"
					labels={topPools.map(p => p.pair)}
					datasets={[
						{
							label: 'Base APY',
							data: topPools.map(p => p.apyBase),
							backgroundColor: 'rgba(0, 212, 170, 0.7)',
							borderRadius: 4,
							borderSkipped: false,
						},
						{
							label: 'Reward APY',
							data: topPools.map(p => p.apyReward),
							backgroundColor: 'rgba(14, 165, 233, 0.7)',
							borderRadius: 4,
							borderSkipped: false,
						}
					]}
					options={{
						scales: {
							x: { stacked: true, grid: { display: false } },
							y: { stacked: true, ticks: { callback: (v: number) => v + '%' } }
						}
					}}
					height="260px"
				/>
			</div>
		</div>
	</section>

	<!-- Protocols overview -->
	<section class="protocols-section animate-fadeUp delay-4">
		<h2 class="section-title">Protocols</h2>
		<div class="protocols-grid">
			{#each protocols as proto, i}
				<div class="protocol-card animate-fadeUp" style="animation-delay: {0.3 + i * 0.06}s">
					<div class="proto-header">
						<span class="proto-logo">{proto.logo}</span>
						<div>
							<div class="proto-name">{proto.name}</div>
							<span class="badge" class:badge-success={proto.tvlChange24h > 0} class:badge-danger={proto.tvlChange24h < 0}>
								{proto.tvlChange24h > 0 ? '+' : ''}{proto.tvlChange24h.toFixed(1)}%
							</span>
						</div>
					</div>
					<div class="proto-cat">{proto.category}</div>
					<div class="proto-tvl">{formatTVL(proto.tvl)}</div>
					<div class="proto-pools">{proto.pools.length} pool{proto.pools.length !== 1 ? 's' : ''}</div>
					<div class="proto-desc">{proto.description}</div>
				</div>
			{/each}
		</div>
	</section>

	<!-- Pool table -->
	<section class="pools-section animate-fadeUp delay-5">
		<div class="pools-header">
			<h2 class="section-title">All Yield Opportunities</h2>
			<div class="pools-controls">
				<div class="search-box">
					<span class="search-icon">🔍</span>
					<input type="text" placeholder="Search pools..." bind:value={$searchQuery} />
				</div>
			</div>
		</div>

		<div class="filter-row">
			<div class="filter-group">
				<span class="filter-label">Risk:</span>
				{#each ['Low', 'Medium', 'High'] as risk}
					<button
						class="filter-chip"
						class:active={$riskFilter.includes(risk)}
						onclick={() => toggleRisk(risk)}
						style="--chip-color: {getRiskColor(risk)}"
					>{risk}</button>
				{/each}
			</div>
			<div class="filter-group">
				<span class="filter-label">Type:</span>
				{#each ['DEX', 'Lending', 'Staking', 'Derivatives'] as cat}
					<button
						class="filter-chip"
						class:active={$categoryFilter.includes(cat)}
						onclick={() => toggleCategory(cat)}
					>{cat}</button>
				{/each}
			</div>
		</div>

		<div class="table-container">
			<table>
				<thead>
					<tr>
						<th onclick={() => handleSort('name')}>Pool{sortIndicator('name')}</th>
						<th>Protocol</th>
						<th onclick={() => handleSort('apy')}>APY{sortIndicator('apy')}</th>
						<th onclick={() => handleSort('tvl')}>TVL{sortIndicator('tvl')}</th>
						<th class="hide-mobile" onclick={() => handleSort('volume24h')}>24h Vol{sortIndicator('volume24h')}</th>
						<th class="hide-mobile" onclick={() => handleSort('fees24h')}>24h Fees{sortIndicator('fees24h')}</th>
						<th onclick={() => handleSort('risk')}>Risk{sortIndicator('risk')}</th>
						<th></th>
					</tr>
				</thead>
				<tbody>
					{#each $allPools as pool, i}
						<tr class="pool-row" onclick={() => poolToShow = pool}>
							<td>
								<div class="pool-name">
									<span class="pool-pair">{pool.pair}</span>
								</div>
							</td>
							<td>
								<div class="proto-badge">
									<span>{pool.protocolLogo}</span>
									<span>{pool.protocol}</span>
								</div>
							</td>
							<td>
								<div class="apy-cell">
									<span class="apy-total">{pool.apy.toFixed(1)}%</span>
									{#if pool.apyReward > 0}
										<span class="apy-breakdown">
											{pool.apyBase.toFixed(1)}% + <span style="color: var(--accent-secondary)">{pool.apyReward.toFixed(1)}%</span>
										</span>
									{/if}
								</div>
							</td>
							<td><span class="mono">{formatTVL(pool.tvl)}</span></td>
							<td class="hide-mobile"><span class="mono">{formatTVL(pool.volume24h)}</span></td>
							<td class="hide-mobile"><span class="mono">{formatTVL(pool.fees24h)}</span></td>
							<td>
								<span class="risk-badge" style="color: {getRiskColor(pool.risk)}; background: {getRiskColor(pool.risk)}15">
									{pool.risk}
								</span>
							</td>
							<td>
								<button class="btn btn-ghost btn-sm" onclick={() => poolToShow = pool}>
									→
								</button>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</section>
</div>

<PoolDetailModal pool={poolToShow} onclose={() => poolToShow = null} />

<style>
	.dashboard { display: flex; flex-direction: column; gap: 2rem; }

	/* Hero */
	.hero {
		position: relative;
		padding: 3rem 2.5rem;
		border-radius: var(--radius-xl);
		background: var(--bg-card);
		border: 1px solid var(--border-secondary);
		overflow: hidden;
	}
	.hero-content { position: relative; z-index: 2; }
	.hero-badge {
		display: inline-flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.3rem 0.875rem;
		background: rgba(0, 212, 170, 0.08);
		border: 1px solid rgba(0, 212, 170, 0.2);
		border-radius: 100px;
		font-size: 0.75rem;
		color: var(--accent-primary);
		font-weight: 600;
		margin-bottom: 1.25rem;
	}
	.hero-badge-dot {
		width: 6px; height: 6px;
		background: var(--accent-primary);
		border-radius: 50%;
		animation: pulse 2s infinite;
	}
	.hero h1 {
		font-size: 2.5rem;
		font-weight: 900;
		letter-spacing: -0.03em;
		line-height: 1.1;
		margin-bottom: 0.75rem;
		background: var(--gradient-primary);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}
	.hero-sub {
		font-size: 1.05rem;
		color: var(--text-secondary);
		max-width: 540px;
		line-height: 1.6;
	}
	.hero-visual {
		position: absolute;
		top: 0; right: 0; bottom: 0;
		width: 50%;
		pointer-events: none;
	}
	.hero-orb {
		position: absolute;
		border-radius: 50%;
		filter: blur(60px);
		animation: float 6s ease-in-out infinite;
	}
	.orb-1 {
		width: 200px; height: 200px;
		background: rgba(0, 212, 170, 0.15);
		top: 10%; right: 15%;
	}
	.orb-2 {
		width: 150px; height: 150px;
		background: rgba(14, 165, 233, 0.12);
		top: 40%; right: 35%;
		animation-delay: -2s;
	}
	.orb-3 {
		width: 100px; height: 100px;
		background: rgba(124, 92, 252, 0.12);
		top: 20%; right: 5%;
		animation-delay: -4s;
	}

	/* Charts */
	.charts-grid {
		display: grid;
		grid-template-columns: 1fr 1.4fr;
		gap: 1rem;
	}
	.chart-card h3 {
		font-size: 0.9rem;
		font-weight: 600;
		color: var(--text-secondary);
		margin-bottom: 1rem;
	}

	/* Section titles */
	.section-title {
		font-size: 1.25rem;
		font-weight: 700;
		letter-spacing: -0.01em;
		margin-bottom: 1rem;
	}

	/* Protocols */
	.protocols-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
		gap: 1rem;
	}
	.protocol-card {
		background: var(--bg-card);
		border: 1px solid var(--border-secondary);
		border-radius: var(--radius-md);
		padding: 1.25rem;
		transition: all var(--transition-normal);
		cursor: default;
	}
	.protocol-card:hover {
		border-color: var(--border-glow);
		box-shadow: var(--shadow-glow);
		transform: translateY(-2px);
	}
	.proto-header {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		margin-bottom: 0.75rem;
	}
	.proto-logo { font-size: 1.75rem; }
	.proto-name { font-weight: 700; font-size: 1rem; }
	.proto-cat {
		font-size: 0.7rem;
		color: var(--text-tertiary);
		text-transform: uppercase;
		letter-spacing: 0.06em;
		font-weight: 600;
		margin-bottom: 0.5rem;
	}
	.proto-tvl {
		font-family: var(--font-mono);
		font-size: 1.25rem;
		font-weight: 700;
		color: var(--accent-primary);
		margin-bottom: 0.25rem;
	}
	.proto-pools {
		font-size: 0.8rem;
		color: var(--text-secondary);
		margin-bottom: 0.5rem;
	}
	.proto-desc {
		font-size: 0.8rem;
		color: var(--text-tertiary);
		line-height: 1.4;
	}

	/* Pool table */
	.pools-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		flex-wrap: wrap;
		gap: 1rem;
	}
	.search-box {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		background: var(--bg-tertiary);
		border: 1px solid var(--border-secondary);
		border-radius: var(--radius-sm);
		padding: 0.5rem 0.875rem;
		transition: border-color var(--transition-fast);
	}
	.search-box:focus-within { border-color: var(--accent-primary); }
	.search-icon { font-size: 0.875rem; }
	.search-box input {
		background: transparent;
		border: none;
		color: var(--text-primary);
		font-family: var(--font-display);
		font-size: 0.875rem;
		outline: none;
		width: 180px;
	}
	.search-box input::placeholder { color: var(--text-tertiary); }

	.filter-row {
		display: flex;
		gap: 1.5rem;
		flex-wrap: wrap;
		margin-bottom: 1rem;
	}
	.filter-group {
		display: flex;
		align-items: center;
		gap: 0.375rem;
	}
	.filter-label {
		font-size: 0.75rem;
		color: var(--text-tertiary);
		font-weight: 600;
		margin-right: 0.25rem;
	}
	.filter-chip {
		padding: 0.25rem 0.625rem;
		border: 1px solid var(--border-secondary);
		background: var(--bg-tertiary);
		color: var(--text-secondary);
		border-radius: 100px;
		font-size: 0.75rem;
		font-family: var(--font-display);
		font-weight: 500;
		cursor: pointer;
		transition: all var(--transition-fast);
	}
	.filter-chip:hover { border-color: var(--text-tertiary); color: var(--text-primary); }
	.filter-chip.active {
		background: rgba(0, 212, 170, 0.1);
		border-color: var(--accent-primary);
		color: var(--accent-primary);
	}

	.pool-row { cursor: pointer; }
	.pool-pair { font-weight: 600; }
	.proto-badge {
		display: flex;
		align-items: center;
		gap: 0.375rem;
		font-size: 0.8rem;
		color: var(--text-secondary);
	}
	.apy-cell { display: flex; flex-direction: column; }
	.apy-total { font-family: var(--font-mono); font-weight: 700; color: var(--accent-primary); }
	.apy-breakdown { font-size: 0.7rem; color: var(--text-tertiary); font-family: var(--font-mono); }
	.mono { font-family: var(--font-mono); }
	.risk-badge {
		padding: 0.2rem 0.5rem;
		border-radius: 100px;
		font-size: 0.7rem;
		font-weight: 600;
	}

	@media (max-width: 768px) {
		.hero h1 { font-size: 1.75rem; }
		.hero { padding: 2rem 1.5rem; }
		.hero-visual { display: none; }
		.charts-grid { grid-template-columns: 1fr; }
		.protocols-grid { grid-template-columns: 1fr; }
	}
</style>
