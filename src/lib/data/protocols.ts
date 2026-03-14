export interface Protocol {
	id: string;
	name: string;
	logo: string;
	category: 'DEX' | 'Lending' | 'Yield' | 'Derivatives' | 'Staking';
	description: string;
	tvl: number;
	tvlChange24h: number;
	website: string;
	pools: Pool[];
}

export interface Pool {
	id: string;
	name: string;
	pair: string;
	apy: number;
	apyBase: number;
	apyReward: number;
	tvl: number;
	risk: 'Low' | 'Medium' | 'High';
	riskScore: number; // 1-10
	chain: 'TON';
	volume24h: number;
	fees24h: number;
	il7d: number; // impermanent loss 7d %
}

export interface HistoricalData {
	date: string;
	apy: number;
	tvl: number;
	price: number;
	volume: number;
}

// Generate realistic historical data
function generateHistory(baseApy: number, baseTvl: number, days: number = 90): HistoricalData[] {
	const data: HistoricalData[] = [];
	let apy = baseApy;
	let tvl = baseTvl;
	let price = 2.8 + Math.random() * 0.5;
	const now = new Date();

	for (let i = days; i >= 0; i--) {
		const date = new Date(now);
		date.setDate(date.getDate() - i);
		apy = Math.max(0.5, apy + (Math.random() - 0.48) * 2);
		tvl = Math.max(baseTvl * 0.5, tvl + (Math.random() - 0.45) * baseTvl * 0.03);
		price = Math.max(1.5, price + (Math.random() - 0.48) * 0.15);
		const volume = tvl * (0.05 + Math.random() * 0.15);
		data.push({
			date: date.toISOString().split('T')[0],
			apy: Math.round(apy * 100) / 100,
			tvl: Math.round(tvl),
			price: Math.round(price * 100) / 100,
			volume: Math.round(volume)
		});
	}
	return data;
}

export const protocols: Protocol[] = [
	{
		id: 'stonfi',
		name: 'STON.fi',
		logo: '💎',
		category: 'DEX',
		description: 'Leading decentralized exchange on TON with concentrated liquidity and low fees.',
		tvl: 284_500_000,
		tvlChange24h: 2.4,
		website: 'https://ston.fi',
		pools: [
			{
				id: 'stonfi-ton-usdt',
				name: 'TON/USDT',
				pair: 'TON/USDT',
				apy: 18.5,
				apyBase: 12.3,
				apyReward: 6.2,
				tvl: 85_200_000,
				risk: 'Low',
				riskScore: 3,
				chain: 'TON',
				volume24h: 12_400_000,
				fees24h: 37_200,
				il7d: -0.12
			},
			{
				id: 'stonfi-ton-usdc',
				name: 'TON/USDC',
				pair: 'TON/USDC',
				apy: 16.8,
				apyBase: 11.1,
				apyReward: 5.7,
				tvl: 62_300_000,
				risk: 'Low',
				riskScore: 3,
				chain: 'TON',
				volume24h: 8_900_000,
				fees24h: 26_700,
				il7d: -0.09
			},
			{
				id: 'stonfi-jton-ton',
				name: 'jTON/TON',
				pair: 'jTON/TON',
				apy: 24.3,
				apyBase: 8.5,
				apyReward: 15.8,
				tvl: 28_100_000,
				risk: 'Medium',
				riskScore: 5,
				chain: 'TON',
				volume24h: 4_200_000,
				fees24h: 12_600,
				il7d: -0.34
			},
			{
				id: 'stonfi-not-ton',
				name: 'NOT/TON',
				pair: 'NOT/TON',
				apy: 42.7,
				apyBase: 15.2,
				apyReward: 27.5,
				tvl: 15_600_000,
				risk: 'High',
				riskScore: 7,
				chain: 'TON',
				volume24h: 6_800_000,
				fees24h: 20_400,
				il7d: -1.85
			}
		]
	},
	{
		id: 'dedust',
		name: 'DeDust.io',
		logo: '🌊',
		category: 'DEX',
		description: 'Next-gen AMM on TON featuring stable swaps, volatile pools, and flash loans.',
		tvl: 198_700_000,
		tvlChange24h: -0.8,
		website: 'https://dedust.io',
		pools: [
			{
				id: 'dedust-ton-usdt',
				name: 'TON/USDT',
				pair: 'TON/USDT',
				apy: 15.2,
				apyBase: 10.8,
				apyReward: 4.4,
				tvl: 54_300_000,
				risk: 'Low',
				riskScore: 3,
				chain: 'TON',
				volume24h: 7_600_000,
				fees24h: 22_800,
				il7d: -0.11
			},
			{
				id: 'dedust-usdt-usdc',
				name: 'USDT/USDC',
				pair: 'USDT/USDC',
				apy: 8.4,
				apyBase: 8.4,
				apyReward: 0,
				tvl: 42_100_000,
				risk: 'Low',
				riskScore: 1,
				chain: 'TON',
				volume24h: 18_200_000,
				fees24h: 9_100,
				il7d: -0.001
			},
			{
				id: 'dedust-dogs-ton',
				name: 'DOGS/TON',
				pair: 'DOGS/TON',
				apy: 56.8,
				apyBase: 22.1,
				apyReward: 34.7,
				tvl: 8_900_000,
				risk: 'High',
				riskScore: 8,
				chain: 'TON',
				volume24h: 3_400_000,
				fees24h: 10_200,
				il7d: -3.21
			}
		]
	},
	{
		id: 'evaa',
		name: 'Evaa Protocol',
		logo: '🏦',
		category: 'Lending',
		description: 'Decentralized lending and borrowing protocol on TON with variable and stable rates.',
		tvl: 156_200_000,
		tvlChange24h: 1.2,
		website: 'https://evaa.finance',
		pools: [
			{
				id: 'evaa-ton-supply',
				name: 'TON Supply',
				pair: 'TON',
				apy: 6.8,
				apyBase: 4.2,
				apyReward: 2.6,
				tvl: 78_400_000,
				risk: 'Low',
				riskScore: 2,
				chain: 'TON',
				volume24h: 2_100_000,
				fees24h: 14_300,
				il7d: 0
			},
			{
				id: 'evaa-usdt-supply',
				name: 'USDT Supply',
				pair: 'USDT',
				apy: 9.2,
				apyBase: 9.2,
				apyReward: 0,
				tvl: 45_600_000,
				risk: 'Low',
				riskScore: 1,
				chain: 'TON',
				volume24h: 1_800_000,
				fees24h: 11_500,
				il7d: 0
			},
			{
				id: 'evaa-jton-supply',
				name: 'jTON Supply',
				pair: 'jTON',
				apy: 12.4,
				apyBase: 7.8,
				apyReward: 4.6,
				tvl: 22_300_000,
				risk: 'Medium',
				riskScore: 4,
				chain: 'TON',
				volume24h: 890_000,
				fees24h: 6_200,
				il7d: 0
			}
		]
	},
	{
		id: 'storm',
		name: 'Storm Trade',
		logo: '⚡',
		category: 'Derivatives',
		description: 'Perpetual futures DEX on TON with up to 50x leverage and deep liquidity.',
		tvl: 67_800_000,
		tvlChange24h: 5.1,
		website: 'https://storm.tg',
		pools: [
			{
				id: 'storm-vault',
				name: 'Storm Vault',
				pair: 'USDT',
				apy: 22.6,
				apyBase: 22.6,
				apyReward: 0,
				tvl: 34_200_000,
				risk: 'Medium',
				riskScore: 5,
				chain: 'TON',
				volume24h: 45_600_000,
				fees24h: 91_200,
				il7d: 0
			},
			{
				id: 'storm-staking',
				name: 'STORM Staking',
				pair: 'STORM',
				apy: 35.4,
				apyBase: 0,
				apyReward: 35.4,
				tvl: 12_800_000,
				risk: 'High',
				riskScore: 7,
				chain: 'TON',
				volume24h: 890_000,
				fees24h: 4_450,
				il7d: 0
			}
		]
	},
	{
		id: 'tonstakers',
		name: 'TON Stakers',
		logo: '🥩',
		category: 'Staking',
		description: 'Liquid staking protocol for TON. Stake TON, receive tsTON, earn staking rewards.',
		tvl: 312_000_000,
		tvlChange24h: 0.3,
		website: 'https://tonstakers.com',
		pools: [
			{
				id: 'tonstakers-ton',
				name: 'TON Liquid Staking',
				pair: 'TON → tsTON',
				apy: 5.2,
				apyBase: 5.2,
				apyReward: 0,
				tvl: 312_000_000,
				risk: 'Low',
				riskScore: 2,
				chain: 'TON',
				volume24h: 5_400_000,
				fees24h: 44_500,
				il7d: 0
			}
		]
	},
	{
		id: 'bemo',
		name: 'Bemo',
		logo: '🐻',
		category: 'Staking',
		description: 'Liquid staking on TON with stTON. Composable across TON DeFi ecosystem.',
		tvl: 189_400_000,
		tvlChange24h: 1.7,
		website: 'https://bemo.finance',
		pools: [
			{
				id: 'bemo-ton',
				name: 'TON Staking',
				pair: 'TON → stTON',
				apy: 4.8,
				apyBase: 4.8,
				apyReward: 0,
				tvl: 189_400_000,
				risk: 'Low',
				riskScore: 2,
				chain: 'TON',
				volume24h: 3_200_000,
				fees24h: 24_900,
				il7d: 0
			}
		]
	}
];

export const historyCache: Record<string, HistoricalData[]> = {};

export function getHistory(poolId: string): HistoricalData[] {
	if (!historyCache[poolId]) {
		const pool = protocols.flatMap(p => p.pools).find(p => p.id === poolId);
		if (pool) {
			historyCache[poolId] = generateHistory(pool.apy, pool.tvl);
		} else {
			historyCache[poolId] = generateHistory(10, 10_000_000);
		}
	}
	return historyCache[poolId];
}

export function getAllPools(): (Pool & { protocol: string; protocolLogo: string })[] {
	return protocols.flatMap(p =>
		p.pools.map(pool => ({
			...pool,
			protocol: p.name,
			protocolLogo: p.logo
		}))
	);
}

export function formatTVL(value: number): string {
	if (value >= 1_000_000_000) return `$${(value / 1_000_000_000).toFixed(2)}B`;
	if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
	if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
	return `$${value.toFixed(0)}`;
}

export function formatNumber(value: number): string {
	return new Intl.NumberFormat('en-US').format(Math.round(value));
}

export function formatPercent(value: number): string {
	return `${value >= 0 ? '+' : ''}${value.toFixed(2)}%`;
}

export function getRiskColor(risk: string): string {
	switch (risk) {
		case 'Low': return '#00d4aa';
		case 'Medium': return '#f0b429';
		case 'High': return '#ff4757';
		default: return '#8b95a5';
	}
}
