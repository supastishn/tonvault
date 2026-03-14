<script lang="ts">
	import { nodeTemplates, strategyTemplates, type StrategyNode, type NodeType, type Strategy } from '$lib/data/strategies';
	import { userStrategies } from '$lib/stores/app';

	let activeStrategy = $state<Strategy | null>(null);
	let nodes = $state<StrategyNode[]>([]);
	let draggingNode = $state<string | null>(null);
	let connecting = $state<{ from: string; x: number; y: number } | null>(null);
	let canvasRef: HTMLDivElement;
	let dragOffset = { x: 0, y: 0 };
	let showTemplates = $state(true);
	let showNodePanel = $state(true);
	let editingNode = $state<StrategyNode | null>(null);

	function loadTemplate(template: Strategy) {
		activeStrategy = { ...template, id: 'user-' + Date.now(), isTemplate: false };
		nodes = template.nodes.map(n => ({ ...n }));
		showTemplates = false;
	}

	function addNode(type: NodeType, itemIdx: number) {
		const template = nodeTemplates[type].items[itemIdx];
		const node: StrategyNode = {
			id: 'node-' + Date.now(),
			type,
			label: template.label,
			description: template.description,
			icon: template.icon,
			x: 200 + Math.random() * 300,
			y: 100 + Math.random() * 200,
			params: { ...template.defaultParams },
			connected: []
		};
		nodes = [...nodes, node];
	}

	function deleteNode(id: string) {
		nodes = nodes.filter(n => n.id !== id).map(n => ({
			...n,
			connected: n.connected.filter(c => c !== id)
		}));
		if (editingNode?.id === id) editingNode = null;
	}

	function getNodeColor(type: NodeType): string {
		return nodeTemplates[type].color;
	}

	function handleMouseDown(e: MouseEvent, nodeId: string) {
		const node = nodes.find(n => n.id === nodeId);
		if (!node) return;
		draggingNode = nodeId;
		const rect = canvasRef.getBoundingClientRect();
		dragOffset = { x: e.clientX - rect.left - node.x, y: e.clientY - rect.top - node.y };
	}

	function handleMouseMove(e: MouseEvent) {
		if (!draggingNode || !canvasRef) return;
		const rect = canvasRef.getBoundingClientRect();
		const x = Math.max(0, e.clientX - rect.left - dragOffset.x);
		const y = Math.max(0, e.clientY - rect.top - dragOffset.y);
		nodes = nodes.map(n => n.id === draggingNode ? { ...n, x, y } : n);
	}

	function handleMouseUp() {
		draggingNode = null;
		connecting = null;
	}

	function startConnect(nodeId: string, e: MouseEvent) {
		e.stopPropagation();
		const node = nodes.find(n => n.id === nodeId);
		if (!node) return;
		connecting = { from: nodeId, x: node.x + 160, y: node.y + 30 };
	}

	function endConnect(nodeId: string) {
		if (connecting && connecting.from !== nodeId) {
			nodes = nodes.map(n =>
				n.id === connecting!.from
					? { ...n, connected: [...new Set([...n.connected, nodeId])] }
					: n
			);
		}
		connecting = null;
	}

	function saveStrategy() {
		if (!activeStrategy) return;
		const strat: Strategy = {
			...activeStrategy,
			nodes: [...nodes]
		};
		$userStrategies = [...$userStrategies.filter(s => s.id !== strat.id), strat];
	}

	function newStrategy() {
		activeStrategy = {
			id: 'user-' + Date.now(),
			name: 'New Strategy',
			description: 'Custom strategy',
			risk: 'Medium',
			expectedApy: 0,
			nodes: [],
			backtestReturn: 0,
			maxDrawdown: 0,
			sharpeRatio: 0,
			isTemplate: false
		};
		nodes = [];
		showTemplates = false;
	}

	// SVG path for connections
	function getConnectionPath(from: StrategyNode, to: StrategyNode): string {
		const x1 = from.x + 160;
		const y1 = from.y + 30;
		const x2 = to.x;
		const y2 = to.y + 30;
		const cx = (x1 + x2) / 2;
		return `M ${x1} ${y1} C ${cx} ${y1}, ${cx} ${y2}, ${x2} ${y2}`;
	}
</script>

<div class="strategy-page">
	<div class="page-header animate-fadeUp">
		<div>
			<h1>🧩 Strategy Builder</h1>
			<p>Create automated DeFi strategies with visual flow programming. Connect triggers, conditions, and actions.</p>
		</div>
		<div class="header-actions">
			<button class="btn btn-secondary" onclick={() => { showTemplates = true; activeStrategy = null; }}>
				📋 Templates
			</button>
			<button class="btn btn-primary" onclick={newStrategy}>
				+ New Strategy
			</button>
		</div>
	</div>

	{#if showTemplates && !activeStrategy}
		<!-- Template gallery -->
		<div class="templates-section animate-fadeUp delay-2">
			<h2 class="section-title">Strategy Templates</h2>
			<p class="section-desc">Start with a proven template, then customize to your needs.</p>
			<div class="templates-grid">
				{#each strategyTemplates as template, i}
					<div class="template-card animate-fadeUp" style="animation-delay: {0.2 + i * 0.08}s">
						<div class="template-header">
							<h3>{template.name}</h3>
							<span class="badge" class:badge-success={template.risk === 'Low'} class:badge-warning={template.risk === 'Medium'} class:badge-danger={template.risk === 'High'}>
								{template.risk} Risk
							</span>
						</div>
						<p class="template-desc">{template.description}</p>
						<div class="template-metrics">
							<div class="tm">
								<span class="tm-label">Expected APY</span>
								<span class="tm-value" style="color: var(--accent-primary)">{template.expectedApy}%</span>
							</div>
							<div class="tm">
								<span class="tm-label">Backtest Return</span>
								<span class="tm-value">{template.backtestReturn}%</span>
							</div>
							<div class="tm">
								<span class="tm-label">Max Drawdown</span>
								<span class="tm-value" style="color: var(--accent-danger)">{template.maxDrawdown}%</span>
							</div>
							<div class="tm">
								<span class="tm-label">Sharpe Ratio</span>
								<span class="tm-value">{template.sharpeRatio}</span>
							</div>
						</div>
						<div class="template-nodes">
							{#each template.nodes as node}
								<span class="mini-node" style="background: {getNodeColor(node.type)}20; color: {getNodeColor(node.type)}; border-color: {getNodeColor(node.type)}40">
									{node.icon} {node.label}
								</span>
							{/each}
						</div>
						<button class="btn btn-primary" style="width: 100%; margin-top: 1rem;" onclick={() => loadTemplate(template)}>
							Use Template
						</button>
					</div>
				{/each}
			</div>
		</div>
	{:else if activeStrategy}
		<!-- Strategy editor -->
		<div class="editor-layout animate-fadeUp delay-1">
			<!-- Left panel: node palette -->
			{#if showNodePanel}
				<div class="node-palette">
					<div class="palette-header">
						<h3>Nodes</h3>
						<button class="btn btn-ghost btn-sm" onclick={() => showNodePanel = false}>◀</button>
					</div>
					{#each Object.entries(nodeTemplates) as [type, config]}
						<div class="palette-category">
							<div class="palette-cat-header" style="color: {config.color}">
								{config.icon} {config.label}
							</div>
							{#each config.items as item, idx}
								<button class="palette-node" onclick={() => addNode(type as NodeType, idx)}>
									<span class="pn-icon">{item.icon}</span>
									<div class="pn-info">
										<span class="pn-label">{item.label}</span>
										<span class="pn-desc">{item.description}</span>
									</div>
								</button>
							{/each}
						</div>
					{/each}
				</div>
			{:else}
				<button class="show-panel-btn" onclick={() => showNodePanel = true}>▶ Nodes</button>
			{/if}

			<!-- Canvas -->
			<div class="canvas-area">
				<div class="canvas-toolbar">
					<input
						type="text"
						class="strategy-name-input"
						bind:value={activeStrategy.name}
						placeholder="Strategy name..."
					/>
					<div class="toolbar-actions">
						<button class="btn btn-secondary btn-sm" onclick={saveStrategy}>💾 Save</button>
						<button class="btn btn-primary btn-sm" onclick={() => { saveStrategy(); }}>▶ Backtest</button>
					</div>
				</div>

				<!-- svelte-ignore a11y_no_static_element_interactions -->
				<div
					class="node-canvas"
					bind:this={canvasRef}
					onmousemove={handleMouseMove}
					onmouseup={handleMouseUp}
					onmouseleave={handleMouseUp}
				>
					<!-- Connection SVG -->
					<svg class="connections-svg">
						{#each nodes as node}
							{#each node.connected as targetId}
								{@const target = nodes.find(n => n.id === targetId)}
								{#if target}
									<path
										d={getConnectionPath(node, target)}
										stroke={getNodeColor(node.type)}
										stroke-width="2"
										fill="none"
										opacity="0.6"
									/>
									<!-- Arrow -->
									<circle
										cx={target.x}
										cy={target.y + 30}
										r="4"
										fill={getNodeColor(node.type)}
										opacity="0.8"
									/>
								{/if}
							{/each}
						{/each}
					</svg>

					{#if nodes.length === 0}
						<div class="canvas-empty">
							<span class="empty-icon">🧩</span>
							<p>Drag nodes from the panel to build your strategy</p>
							<p class="empty-sub">Connect triggers → conditions → actions → outputs</p>
						</div>
					{/if}

					<!-- Nodes -->
					{#each nodes as node (node.id)}
						<!-- svelte-ignore a11y_no_static_element_interactions -->
						<div
							class="flow-node"
							class:selected={editingNode?.id === node.id}
							style="left: {node.x}px; top: {node.y}px; --node-color: {getNodeColor(node.type)}"
							onmousedown={(e) => handleMouseDown(e, node.id)}
							ondblclick={() => editingNode = editingNode?.id === node.id ? null : node}
						>
							<div class="fn-header">
								<span class="fn-type-dot"></span>
								<span class="fn-icon">{node.icon}</span>
								<span class="fn-label">{node.label}</span>
								<button class="fn-delete" onclick={() => deleteNode(node.id)}>×</button>
							</div>
							<div class="fn-body">
								<span class="fn-desc">{node.description}</span>
							</div>
							<!-- Connect handle -->
							<!-- svelte-ignore a11y_no_static_element_interactions -->
							<div
								class="fn-connect-out"
								onmousedown={(e) => startConnect(node.id, e)}
								onmouseup={() => endConnect(node.id)}
							>
								<span>→</span>
							</div>
							<!-- svelte-ignore a11y_no_static_element_interactions -->
							<div
								class="fn-connect-in"
								onmouseup={() => endConnect(node.id)}
							></div>
						</div>
					{/each}
				</div>
			</div>

			<!-- Right panel: node editor -->
			{#if editingNode}
				<div class="node-editor">
					<div class="editor-header">
						<h3>{editingNode.icon} {editingNode.label}</h3>
						<button class="btn btn-ghost btn-sm" onclick={() => editingNode = null}>✕</button>
					</div>
					<div class="editor-fields">
						{#each Object.entries(editingNode.params) as [key, value]}
							<div class="field">
								<label>{key}</label>
								<input type="text" value={String(value)}
									oninput={(e) => {
										if (editingNode) {
											editingNode.params[key] = (e.target as HTMLInputElement).value;
											nodes = nodes.map(n => n.id === editingNode!.id ? { ...editingNode! } : n);
										}
									}}
								/>
							</div>
						{/each}
					</div>
				</div>
			{/if}
		</div>
	{/if}
</div>

<style>
	.strategy-page { display: flex; flex-direction: column; gap: 1.5rem; }

	.page-header {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 1rem;
		flex-wrap: wrap;
	}
	.page-header h1 { font-size: 1.75rem; font-weight: 800; letter-spacing: -0.02em; }
	.page-header p { color: var(--text-secondary); margin-top: 0.375rem; font-size: 0.9rem; }
	.header-actions { display: flex; gap: 0.5rem; }

	.section-title { font-size: 1.1rem; font-weight: 700; }
	.section-desc { color: var(--text-secondary); font-size: 0.875rem; margin-bottom: 1rem; }

	/* Templates */
	.templates-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
		gap: 1rem;
	}
	.template-card {
		background: var(--bg-card);
		border: 1px solid var(--border-secondary);
		border-radius: var(--radius-md);
		padding: 1.5rem;
		transition: all var(--transition-normal);
	}
	.template-card:hover {
		border-color: var(--border-glow);
		box-shadow: var(--shadow-glow);
	}
	.template-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 0.75rem;
	}
	.template-header h3 { font-size: 1rem; font-weight: 700; }
	.template-desc { font-size: 0.825rem; color: var(--text-secondary); line-height: 1.5; margin-bottom: 1rem; }
	.template-metrics {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 0.5rem;
		margin-bottom: 0.875rem;
	}
	.tm {
		background: var(--bg-tertiary);
		border-radius: var(--radius-sm);
		padding: 0.5rem 0.75rem;
	}
	.tm-label {
		display: block;
		font-size: 0.65rem;
		color: var(--text-tertiary);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		font-weight: 600;
	}
	.tm-value {
		font-family: var(--font-mono);
		font-weight: 700;
		font-size: 0.95rem;
	}
	.template-nodes {
		display: flex;
		flex-wrap: wrap;
		gap: 0.375rem;
	}
	.mini-node {
		padding: 0.2rem 0.5rem;
		border-radius: 100px;
		font-size: 0.7rem;
		font-weight: 500;
		border: 1px solid;
	}

	/* Editor layout */
	.editor-layout {
		display: flex;
		gap: 0;
		min-height: 600px;
		border: 1px solid var(--border-secondary);
		border-radius: var(--radius-lg);
		overflow: hidden;
		background: var(--bg-secondary);
	}

	/* Node palette */
	.node-palette {
		width: 240px;
		flex-shrink: 0;
		background: var(--bg-card);
		border-right: 1px solid var(--border-secondary);
		overflow-y: auto;
		max-height: 650px;
	}
	.palette-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1rem;
		border-bottom: 1px solid var(--border-secondary);
	}
	.palette-header h3 { font-size: 0.9rem; font-weight: 700; }
	.palette-category { padding: 0.5rem; }
	.palette-cat-header {
		font-size: 0.7rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		padding: 0.5rem;
	}
	.palette-node {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		width: 100%;
		padding: 0.5rem;
		background: transparent;
		border: 1px solid transparent;
		border-radius: var(--radius-sm);
		cursor: pointer;
		transition: all var(--transition-fast);
		text-align: left;
		font-family: var(--font-display);
		color: var(--text-primary);
	}
	.palette-node:hover {
		background: var(--bg-tertiary);
		border-color: var(--border-primary);
	}
	.pn-icon { font-size: 1.1rem; flex-shrink: 0; }
	.pn-info { display: flex; flex-direction: column; min-width: 0; }
	.pn-label { font-size: 0.8rem; font-weight: 600; }
	.pn-desc { font-size: 0.65rem; color: var(--text-tertiary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

	.show-panel-btn {
		position: absolute;
		left: 0;
		top: 50%;
		transform: translateY(-50%);
		background: var(--bg-card);
		border: 1px solid var(--border-secondary);
		border-left: none;
		border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
		padding: 0.5rem;
		color: var(--text-secondary);
		font-family: var(--font-display);
		font-size: 0.75rem;
		cursor: pointer;
		z-index: 5;
	}

	/* Canvas */
	.canvas-area {
		flex: 1;
		display: flex;
		flex-direction: column;
		min-width: 0;
	}
	.canvas-toolbar {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 0.75rem 1rem;
		border-bottom: 1px solid var(--border-secondary);
		background: var(--bg-card);
	}
	.strategy-name-input {
		background: transparent;
		border: none;
		color: var(--text-primary);
		font-family: var(--font-display);
		font-size: 1rem;
		font-weight: 700;
		outline: none;
		width: 300px;
	}
	.toolbar-actions { display: flex; gap: 0.5rem; }

	.node-canvas {
		flex: 1;
		position: relative;
		overflow: auto;
		background:
			radial-gradient(circle at 1px 1px, var(--border-secondary) 1px, transparent 0);
		background-size: 24px 24px;
		min-height: 500px;
	}
	.connections-svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
		z-index: 1;
	}
	.canvas-empty {
		position: absolute;
		inset: 0;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		color: var(--text-tertiary);
		z-index: 0;
	}
	.empty-icon { font-size: 3rem; margin-bottom: 1rem; opacity: 0.3; }
	.canvas-empty p { font-size: 0.9rem; }
	.empty-sub { font-size: 0.75rem; margin-top: 0.25rem; }

	/* Flow nodes */
	.flow-node {
		position: absolute;
		width: 160px;
		background: var(--bg-card);
		border: 1.5px solid var(--border-secondary);
		border-radius: var(--radius-sm);
		cursor: grab;
		z-index: 2;
		transition: box-shadow var(--transition-fast);
		user-select: none;
	}
	.flow-node:hover, .flow-node.selected {
		border-color: var(--node-color);
		box-shadow: 0 0 16px color-mix(in srgb, var(--node-color) 30%, transparent);
	}
	.flow-node:active { cursor: grabbing; }
	.fn-header {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		padding: 0.5rem 0.625rem;
		border-bottom: 1px solid var(--border-secondary);
		font-size: 0.75rem;
		font-weight: 600;
	}
	.fn-type-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: var(--node-color);
		flex-shrink: 0;
	}
	.fn-icon { font-size: 0.875rem; }
	.fn-label { flex: 1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
	.fn-delete {
		background: none;
		border: none;
		color: var(--text-tertiary);
		cursor: pointer;
		font-size: 1rem;
		line-height: 1;
		padding: 0;
	}
	.fn-delete:hover { color: var(--accent-danger); }
	.fn-body {
		padding: 0.5rem 0.625rem;
	}
	.fn-desc {
		font-size: 0.7rem;
		color: var(--text-tertiary);
		line-height: 1.3;
	}

	.fn-connect-out, .fn-connect-in {
		position: absolute;
		width: 16px;
		height: 16px;
		border-radius: 50%;
		background: var(--bg-tertiary);
		border: 2px solid var(--node-color);
		cursor: crosshair;
		z-index: 3;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	.fn-connect-out {
		right: -8px;
		top: 50%;
		transform: translateY(-50%);
	}
	.fn-connect-out span { font-size: 0.6rem; color: var(--node-color); }
	.fn-connect-in {
		left: -8px;
		top: 50%;
		transform: translateY(-50%);
		background: var(--bg-card);
	}

	/* Node editor panel */
	.node-editor {
		width: 260px;
		flex-shrink: 0;
		background: var(--bg-card);
		border-left: 1px solid var(--border-secondary);
		overflow-y: auto;
	}
	.editor-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1rem;
		border-bottom: 1px solid var(--border-secondary);
	}
	.editor-header h3 { font-size: 0.9rem; font-weight: 700; }
	.editor-fields { padding: 1rem; }
	.field {
		margin-bottom: 0.875rem;
	}
	.field label {
		display: block;
		font-size: 0.7rem;
		color: var(--text-tertiary);
		text-transform: uppercase;
		letter-spacing: 0.05em;
		font-weight: 600;
		margin-bottom: 0.375rem;
	}
	.field input {
		width: 100%;
		padding: 0.5rem 0.625rem;
		background: var(--bg-tertiary);
		border: 1px solid var(--border-secondary);
		border-radius: var(--radius-sm);
		color: var(--text-primary);
		font-family: var(--font-mono);
		font-size: 0.8rem;
		outline: none;
		transition: border-color var(--transition-fast);
	}
	.field input:focus { border-color: var(--accent-primary); }

	@media (max-width: 768px) {
		.editor-layout { flex-direction: column; }
		.node-palette { width: 100%; max-height: 200px; border-right: none; border-bottom: 1px solid var(--border-secondary); }
		.node-editor { width: 100%; border-left: none; border-top: 1px solid var(--border-secondary); }
	}
</style>
