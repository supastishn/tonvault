export type NodeType = 'trigger' | 'condition' | 'action' | 'output';

export interface StrategyNode {
	id: string;
	type: NodeType;
	label: string;
	description: string;
	icon: string;
	x: number;
	y: number;
	params: Record<string, string | number>;
	connected: string[]; // IDs of connected nodes
}

export interface Strategy {
	id: string;
	name: string;
	description: string;
	risk: 'Low' | 'Medium' | 'High';
	expectedApy: number;
	nodes: StrategyNode[];
	backtestReturn: number;
	maxDrawdown: number;
	sharpeRatio: number;
	isTemplate: boolean;
}

export const nodeTemplates: Record<NodeType, { label: string; icon: string; color: string; items: { label: string; description: string; icon: string; defaultParams: Record<string, string | number> }[] }> = {
	trigger: {
		label: 'Triggers',
		icon: '⚡',
		color: '#00d4aa',
		items: [
			{ label: 'Time Interval', description: 'Execute every N hours', icon: '⏰', defaultParams: { interval: 24, unit: 'hours' } },
			{ label: 'Price Change', description: 'When price changes by %', icon: '📈', defaultParams: { asset: 'TON', change: 5, direction: 'any' } },
			{ label: 'APY Threshold', description: 'When APY crosses threshold', icon: '🎯', defaultParams: { pool: 'stonfi-ton-usdt', threshold: 20, direction: 'above' } },
			{ label: 'TVL Change', description: 'When TVL changes significantly', icon: '💰', defaultParams: { protocol: 'STON.fi', change: 10 } },
			{ label: 'Gas Price', description: 'When gas is below threshold', icon: '⛽', defaultParams: { maxGas: 0.05 } },
		]
	},
	condition: {
		label: 'Conditions',
		icon: '🔀',
		color: '#7c5cfc',
		items: [
			{ label: 'Price Above', description: 'Check if price > value', icon: '⬆️', defaultParams: { asset: 'TON', price: 3.5 } },
			{ label: 'Price Below', description: 'Check if price < value', icon: '⬇️', defaultParams: { asset: 'TON', price: 2.5 } },
			{ label: 'APY Compare', description: 'Compare APY between pools', icon: '⚖️', defaultParams: { poolA: 'stonfi-ton-usdt', poolB: 'dedust-ton-usdt' } },
			{ label: 'Portfolio Balance', description: 'Check allocation %', icon: '📊', defaultParams: { asset: 'TON', minPercent: 30, maxPercent: 70 } },
			{ label: 'Risk Check', description: 'Verify risk score threshold', icon: '🛡️', defaultParams: { maxRisk: 5 } },
		]
	},
	action: {
		label: 'Actions',
		icon: '🎬',
		color: '#0ea5e9',
		items: [
			{ label: 'Swap', description: 'Swap tokens on DEX', icon: '🔄', defaultParams: { from: 'TON', to: 'USDT', amount: 100, dex: 'STON.fi' } },
			{ label: 'Add Liquidity', description: 'Provide LP to pool', icon: '💧', defaultParams: { pool: 'stonfi-ton-usdt', amount: 100 } },
			{ label: 'Remove Liquidity', description: 'Withdraw from LP', icon: '🔥', defaultParams: { pool: 'stonfi-ton-usdt', percent: 100 } },
			{ label: 'Supply/Lend', description: 'Supply to lending protocol', icon: '🏦', defaultParams: { protocol: 'Evaa', asset: 'TON', amount: 100 } },
			{ label: 'Stake', description: 'Stake tokens', icon: '🥩', defaultParams: { protocol: 'TON Stakers', amount: 100 } },
			{ label: 'Claim Rewards', description: 'Harvest pending rewards', icon: '🎁', defaultParams: { protocol: 'all' } },
			{ label: 'Rebalance', description: 'Rebalance portfolio', icon: '⚖️', defaultParams: { target: '50/50' } },
		]
	},
	output: {
		label: 'Outputs',
		icon: '📤',
		color: '#f59e0b',
		items: [
			{ label: 'Notify', description: 'Send notification', icon: '🔔', defaultParams: { channel: 'telegram' } },
			{ label: 'Log', description: 'Record to strategy log', icon: '📝', defaultParams: {} },
			{ label: 'Stop Strategy', description: 'Halt execution', icon: '🛑', defaultParams: {} },
		]
	}
};

export const strategyTemplates: Strategy[] = [
	{
		id: 'auto-compound',
		name: 'Auto-Compound Yields',
		description: 'Automatically harvest and reinvest yield rewards every 24 hours across your LP positions.',
		risk: 'Low',
		expectedApy: 22.4,
		backtestReturn: 18.7,
		maxDrawdown: -4.2,
		sharpeRatio: 2.1,
		isTemplate: true,
		nodes: [
			{ id: 'n1', type: 'trigger', label: 'Time Interval', description: 'Every 24 hours', icon: '⏰', x: 80, y: 150, params: { interval: 24, unit: 'hours' }, connected: ['n2'] },
			{ id: 'n2', type: 'action', label: 'Claim Rewards', description: 'Harvest all pending', icon: '🎁', x: 320, y: 100, params: { protocol: 'all' }, connected: ['n3'] },
			{ id: 'n3', type: 'action', label: 'Add Liquidity', description: 'Reinvest to pool', icon: '💧', x: 560, y: 150, params: { pool: 'stonfi-ton-usdt', amount: 100 }, connected: ['n4'] },
			{ id: 'n4', type: 'output', label: 'Log', description: 'Record compound', icon: '📝', x: 800, y: 150, params: {}, connected: [] },
		]
	},
	{
		id: 'stablecoin-safety',
		name: 'Stablecoin Safety Net',
		description: 'Monitor TON price and automatically swap to USDT if price drops more than 10% to protect against downside.',
		risk: 'Low',
		expectedApy: 8.6,
		backtestReturn: 12.3,
		maxDrawdown: -1.8,
		sharpeRatio: 3.4,
		isTemplate: true,
		nodes: [
			{ id: 'n1', type: 'trigger', label: 'Price Change', description: 'TON drops 10%', icon: '📈', x: 80, y: 150, params: { asset: 'TON', change: -10, direction: 'down' }, connected: ['n2'] },
			{ id: 'n2', type: 'condition', label: 'Portfolio Balance', description: 'TON > 20%', icon: '📊', x: 320, y: 100, params: { asset: 'TON', minPercent: 20 }, connected: ['n3'] },
			{ id: 'n3', type: 'action', label: 'Swap', description: 'TON → USDT', icon: '🔄', x: 560, y: 150, params: { from: 'TON', to: 'USDT', amount: 50, dex: 'STON.fi' }, connected: ['n4'] },
			{ id: 'n4', type: 'output', label: 'Notify', description: 'Alert on Telegram', icon: '🔔', x: 800, y: 150, params: { channel: 'telegram' }, connected: [] },
		]
	},
	{
		id: 'yield-optimizer',
		name: 'Cross-Protocol Yield Hunter',
		description: 'Automatically move liquidity to the highest-yielding pool across STON.fi, DeDust, and Evaa when APY differential exceeds 3%.',
		risk: 'Medium',
		expectedApy: 28.9,
		backtestReturn: 24.5,
		maxDrawdown: -8.7,
		sharpeRatio: 1.8,
		isTemplate: true,
		nodes: [
			{ id: 'n1', type: 'trigger', label: 'Time Interval', description: 'Check every 6h', icon: '⏰', x: 80, y: 150, params: { interval: 6, unit: 'hours' }, connected: ['n2'] },
			{ id: 'n2', type: 'condition', label: 'APY Compare', description: 'Diff > 3%', icon: '⚖️', x: 300, y: 80, params: { poolA: 'stonfi-ton-usdt', poolB: 'dedust-ton-usdt' }, connected: ['n3', 'n5'] },
			{ id: 'n3', type: 'action', label: 'Remove Liquidity', description: 'Withdraw from lower', icon: '🔥', x: 520, y: 80, params: { pool: 'current', percent: 100 }, connected: ['n4'] },
			{ id: 'n4', type: 'action', label: 'Add Liquidity', description: 'Deposit to higher', icon: '💧', x: 740, y: 80, params: { pool: 'best', amount: 100 }, connected: ['n6'] },
			{ id: 'n5', type: 'output', label: 'Log', description: 'No rebalance needed', icon: '📝', x: 520, y: 250, params: {}, connected: [] },
			{ id: 'n6', type: 'output', label: 'Notify', description: 'Rebalance complete', icon: '🔔', x: 940, y: 80, params: { channel: 'telegram' }, connected: [] },
		]
	},
	{
		id: 'leverage-loop',
		name: 'Leveraged Yield Loop',
		description: 'Supply TON to Evaa, borrow USDT, swap to TON, re-supply. Creates leveraged yield exposure with liquidation protection.',
		risk: 'High',
		expectedApy: 45.2,
		backtestReturn: 38.1,
		maxDrawdown: -22.5,
		sharpeRatio: 1.2,
		isTemplate: true,
		nodes: [
			{ id: 'n1', type: 'trigger', label: 'Time Interval', description: 'Daily check', icon: '⏰', x: 80, y: 150, params: { interval: 24, unit: 'hours' }, connected: ['n2'] },
			{ id: 'n2', type: 'condition', label: 'Risk Check', description: 'Health factor > 1.5', icon: '🛡️', x: 300, y: 100, params: { maxRisk: 5 }, connected: ['n3', 'n6'] },
			{ id: 'n3', type: 'action', label: 'Supply/Lend', description: 'Supply TON to Evaa', icon: '🏦', x: 520, y: 60, params: { protocol: 'Evaa', asset: 'TON', amount: 100 }, connected: ['n4'] },
			{ id: 'n4', type: 'action', label: 'Swap', description: 'Borrow USDT → TON', icon: '🔄', x: 740, y: 60, params: { from: 'USDT', to: 'TON', amount: 50, dex: 'DeDust' }, connected: ['n5'] },
			{ id: 'n5', type: 'output', label: 'Log', description: 'Loop complete', icon: '📝', x: 940, y: 60, params: {}, connected: [] },
			{ id: 'n6', type: 'action', label: 'Rebalance', description: 'Deleverage', icon: '⚖️', x: 520, y: 240, params: { target: 'safe' }, connected: ['n7'] },
			{ id: 'n7', type: 'output', label: 'Notify', description: 'Risk alert!', icon: '🔔', x: 740, y: 240, params: { channel: 'telegram' }, connected: [] },
		]
	}
];
