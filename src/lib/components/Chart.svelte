<script lang="ts">
	import { onMount } from 'svelte';
	import Chart from 'chart.js/auto';

	let {
		type = 'line',
		labels = [] as string[],
		datasets = [] as any[],
		options = {} as any,
		height = '300px'
	} = $props();

	let canvas: HTMLCanvasElement;
	let chart: Chart | null = null;

	onMount(() => {
		const ctx = canvas.getContext('2d');
		if (!ctx) return;

		chart = new Chart(ctx, {
			type: type as any,
			data: { labels, datasets },
			options: {
				responsive: true,
				maintainAspectRatio: false,
				interaction: { intersect: false, mode: 'index' },
				plugins: {
					legend: {
						display: datasets.length > 1,
						labels: {
							color: '#8b95a5',
							font: { family: 'Outfit', size: 12 },
							padding: 16,
							usePointStyle: true,
							pointStyleWidth: 8,
						}
					},
					tooltip: {
						backgroundColor: '#1e293b',
						titleColor: '#e8edf5',
						bodyColor: '#8b95a5',
						borderColor: '#1e3a5f',
						borderWidth: 1,
						cornerRadius: 8,
						padding: 12,
						titleFont: { family: 'Outfit', weight: '600' },
						bodyFont: { family: 'JetBrains Mono', size: 12 },
					}
				},
				scales: {
					x: {
						grid: { color: 'rgba(30, 58, 95, 0.3)', drawBorder: false },
						ticks: { color: '#5a657a', font: { family: 'Outfit', size: 11 }, maxTicksLimit: 8 },
						border: { display: false }
					},
					y: {
						grid: { color: 'rgba(30, 58, 95, 0.3)', drawBorder: false },
						ticks: { color: '#5a657a', font: { family: 'JetBrains Mono', size: 11 } },
						border: { display: false }
					}
				},
				...options
			}
		});

		return () => { chart?.destroy(); };
	});

	$effect(() => {
		if (chart) {
			chart.data.labels = labels;
			chart.data.datasets = datasets;
			chart.update('none');
		}
	});
</script>

<div class="chart-wrapper" style="height: {height}">
	<canvas bind:this={canvas}></canvas>
</div>

<style>
	.chart-wrapper {
		position: relative;
		width: 100%;
	}
</style>
