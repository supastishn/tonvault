import { writable, derived } from 'svelte/store';
import { protocols, getAllPools, type Pool } from '$lib/data/protocols';
import { strategyTemplates, type Strategy } from '$lib/data/strategies';

export type SortField = 'apy' | 'tvl' | 'risk' | 'volume24h' | 'fees24h' | 'name';
export type SortDirection = 'asc' | 'desc';

export const currentPage = writable<string>('dashboard');
export const sortField = writable<SortField>('apy');
export const sortDirection = writable<SortDirection>('desc');
export const riskFilter = writable<string[]>(['Low', 'Medium', 'High']);
export const categoryFilter = writable<string[]>(['DEX', 'Lending', 'Yield', 'Derivatives', 'Staking']);
export const searchQuery = writable<string>('');
export const selectedPool = writable<(Pool & { protocol: string; protocolLogo: string }) | null>(null);
export const userStrategies = writable<Strategy[]>([...strategyTemplates]);

export const allPools = derived(
	[sortField, sortDirection, riskFilter, categoryFilter, searchQuery],
	([$sortField, $sortDirection, $riskFilter, $categoryFilter, $searchQuery]) => {
		let pools = getAllPools();

		// Filter by risk
		pools = pools.filter(p => $riskFilter.includes(p.risk));

		// Filter by category
		const protocolCategories = Object.fromEntries(protocols.map(p => [p.name, p.category]));
		pools = pools.filter(p => $categoryFilter.includes(protocolCategories[p.protocol] || 'DEX'));

		// Search
		if ($searchQuery) {
			const q = $searchQuery.toLowerCase();
			pools = pools.filter(p =>
				p.name.toLowerCase().includes(q) ||
				p.pair.toLowerCase().includes(q) ||
				p.protocol.toLowerCase().includes(q)
			);
		}

		// Sort
		pools.sort((a, b) => {
			let aVal: number | string = 0, bVal: number | string = 0;
			switch ($sortField) {
				case 'apy': aVal = a.apy; bVal = b.apy; break;
				case 'tvl': aVal = a.tvl; bVal = b.tvl; break;
				case 'risk': aVal = a.riskScore; bVal = b.riskScore; break;
				case 'volume24h': aVal = a.volume24h; bVal = b.volume24h; break;
				case 'fees24h': aVal = a.fees24h; bVal = b.fees24h; break;
				case 'name': aVal = a.name; bVal = b.name; break;
			}
			if (typeof aVal === 'string') return $sortDirection === 'asc' ? aVal.localeCompare(bVal as string) : (bVal as string).localeCompare(aVal);
			return $sortDirection === 'asc' ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
		});

		return pools;
	}
);

// Portfolio simulation
export interface SimulationResult {
	dates: string[];
	values: number[];
	benchmark: number[];
	totalReturn: number;
	maxDrawdown: number;
	sharpeRatio: number;
	volatility: number;
}

export function runBacktest(strategy: Strategy, initialAmount: number = 10000, days: number = 90): SimulationResult {
	const dates: string[] = [];
	const values: number[] = [];
	const benchmark: number[] = [];
	let value = initialAmount;
	let benchValue = initialAmount;
	let peak = initialAmount;
	let maxDrawdown = 0;
	const dailyReturns: number[] = [];
	const dailyApy = strategy.expectedApy / 365 / 100;
	const benchDailyApy = 5.2 / 365 / 100; // TON staking as benchmark
	const now = new Date();

	for (let i = days; i >= 0; i--) {
		const date = new Date(now);
		date.setDate(date.getDate() - i);
		dates.push(date.toISOString().split('T')[0]);

		// Add realistic volatility
		const noise = (Math.random() - 0.48) * (strategy.risk === 'High' ? 0.03 : strategy.risk === 'Medium' ? 0.015 : 0.005);
		const dailyReturn = dailyApy + noise;
		dailyReturns.push(dailyReturn);

		value *= (1 + dailyReturn);
		benchValue *= (1 + benchDailyApy + (Math.random() - 0.49) * 0.005);

		if (value > peak) peak = value;
		const drawdown = (value - peak) / peak;
		if (drawdown < maxDrawdown) maxDrawdown = drawdown;

		values.push(Math.round(value * 100) / 100);
		benchmark.push(Math.round(benchValue * 100) / 100);
	}

	const avgReturn = dailyReturns.reduce((a, b) => a + b, 0) / dailyReturns.length;
	const volatility = Math.sqrt(dailyReturns.reduce((sum, r) => sum + (r - avgReturn) ** 2, 0) / dailyReturns.length) * Math.sqrt(365);
	const sharpeRatio = volatility > 0 ? (avgReturn * 365 - 0.05) / volatility : 0;

	return {
		dates,
		values,
		benchmark,
		totalReturn: ((value - initialAmount) / initialAmount) * 100,
		maxDrawdown: maxDrawdown * 100,
		sharpeRatio: Math.round(sharpeRatio * 100) / 100,
		volatility: Math.round(volatility * 10000) / 100
	};
}
