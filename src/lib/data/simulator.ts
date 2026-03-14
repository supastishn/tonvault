import { getHistory, type HistoricalData } from './protocols';

export interface SimulationResult {
	dates: string[];
	portfolioValues: number[];
	benchmarkValues: number[];
	totalReturn: number;
	benchmarkReturn: number;
	maxDrawdown: number;
	sharpeRatio: number;
	volatility: number;
	winRate: number;
	bestDay: number;
	worstDay: number;
	avgDailyReturn: number;
	totalFees: number;
	rebalanceCount: number;
}

export interface SimulationConfig {
	initialAmount: number;
	poolId: string;
	strategyId: string;
	duration: number; // days
	compoundFrequency: number; // hours
	rebalanceThreshold: number; // %
	stopLoss: number; // %
	takeProfit: number; // %
}

export function runSimulation(config: SimulationConfig): SimulationResult {
	const history = getHistory(config.poolId);
	const days = Math.min(config.duration, history.length);
	const sliced = history.slice(-days);

	let portfolio = config.initialAmount;
	let benchmark = config.initialAmount;
	const portfolioValues: number[] = [];
	const benchmarkValues: number[] = [];
	const dates: string[] = [];
	let maxVal = portfolio;
	let maxDrawdown = 0;
	const dailyReturns: number[] = [];
	let rebalanceCount = 0;
	const feeRate = 0.003; // 0.3% per trade
	let totalFees = 0;

	for (let i = 0; i < sliced.length; i++) {
		const day = sliced[i];
		const prevDay = i > 0 ? sliced[i - 1] : day;
		
		// Daily yield
		const dailyApy = day.apy / 365;
		const dailyReturn = portfolio * (dailyApy / 100);
		
		// Compounding effect
		const shouldCompound = i % Math.max(1, Math.floor(config.compoundFrequency / 24)) === 0;
		if (shouldCompound && i > 0) {
			const fee = dailyReturn * feeRate;
			totalFees += fee;
			portfolio += dailyReturn - fee;
			rebalanceCount++;
		} else {
			portfolio += dailyReturn;
		}

		// Price impact on LP
		const priceChange = (day.price - prevDay.price) / prevDay.price;
		const ilImpact = -Math.abs(priceChange) * 0.5 * portfolio * 0.01; // Simplified IL
		portfolio += ilImpact;

		// Stop loss / take profit
		const totalPnl = (portfolio - config.initialAmount) / config.initialAmount * 100;
		if (config.stopLoss > 0 && totalPnl < -config.stopLoss) {
			const fee = portfolio * feeRate;
			totalFees += fee;
			portfolio -= fee;
		}
		if (config.takeProfit > 0 && totalPnl > config.takeProfit) {
			const profit = portfolio - config.initialAmount;
			const harvestAmount = profit * 0.5;
			const fee = harvestAmount * feeRate;
			totalFees += fee;
			portfolio -= harvestAmount;
		}

		// Benchmark: simple TON hold
		benchmark = config.initialAmount * (day.price / sliced[0].price);

		// Track metrics
		maxVal = Math.max(maxVal, portfolio);
		const drawdown = (portfolio - maxVal) / maxVal * 100;
		maxDrawdown = Math.min(maxDrawdown, drawdown);

		if (i > 0) {
			dailyReturns.push((portfolio - portfolioValues[i - 1]) / portfolioValues[i - 1] * 100);
		}

		portfolioValues.push(Math.round(portfolio * 100) / 100);
		benchmarkValues.push(Math.round(benchmark * 100) / 100);
		dates.push(day.date);
	}

	const avgReturn = dailyReturns.length > 0 ? dailyReturns.reduce((a, b) => a + b, 0) / dailyReturns.length : 0;
	const variance = dailyReturns.length > 0 ? dailyReturns.reduce((a, b) => a + (b - avgReturn) ** 2, 0) / dailyReturns.length : 0;
	const volatility = Math.sqrt(variance) * Math.sqrt(365);
	const sharpeRatio = volatility > 0 ? (avgReturn * 365 - 4) / volatility : 0; // 4% risk-free

	return {
		dates,
		portfolioValues,
		benchmarkValues,
		totalReturn: ((portfolio - config.initialAmount) / config.initialAmount) * 100,
		benchmarkReturn: ((benchmark - config.initialAmount) / config.initialAmount) * 100,
		maxDrawdown,
		sharpeRatio: Math.round(sharpeRatio * 100) / 100,
		volatility: Math.round(volatility * 100) / 100,
		winRate: dailyReturns.filter(r => r > 0).length / Math.max(1, dailyReturns.length) * 100,
		bestDay: dailyReturns.length > 0 ? Math.max(...dailyReturns) : 0,
		worstDay: dailyReturns.length > 0 ? Math.min(...dailyReturns) : 0,
		avgDailyReturn: avgReturn,
		totalFees: Math.round(totalFees * 100) / 100,
		rebalanceCount
	};
}
