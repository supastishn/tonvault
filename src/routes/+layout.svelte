<script lang="ts">
	import '../app.css';
	import { currentPage } from '$lib/stores/app';

	let { children } = $props();

	const navItems = [
		{ id: 'dashboard', label: 'Dashboard', icon: '📊', href: '/' },
		{ id: 'strategy', label: 'Strategy Builder', icon: '🧩', href: '/strategy' },
		{ id: 'simulator', label: 'Simulator', icon: '🔬', href: '/simulator' },
		{ id: 'risk', label: 'Risk Tools', icon: '🛡️', href: '/risk' },
	];

	let mobileMenuOpen = $state(false);
	let scrolled = $state(false);

	function handleNav(id: string) {
		$currentPage = id;
		mobileMenuOpen = false;
	}

	$effect(() => {
		if (typeof window !== 'undefined') {
			const path = window.location.pathname;
			if (path === '/') $currentPage = 'dashboard';
			else if (path.startsWith('/strategy')) $currentPage = 'strategy';
			else if (path.startsWith('/simulator')) $currentPage = 'simulator';
			else if (path.startsWith('/risk')) $currentPage = 'risk';

			const onScroll = () => { scrolled = window.scrollY > 10; };
			window.addEventListener('scroll', onScroll);
			return () => window.removeEventListener('scroll', onScroll);
		}
	});
</script>

<svelte:head>
	<title>TonVault - DeFi Yield Aggregator for TON</title>
	<meta name="description" content="Professional DeFi yield aggregator and strategy builder for the TON blockchain ecosystem." />
</svelte:head>

<div class="app">
	<nav class="navbar" class:scrolled>
		<div class="nav-inner">
			<a href="/" class="logo" onclick={() => handleNav('dashboard')}>
				<div class="logo-icon">
					<span class="logo-diamond">◆</span>
				</div>
				<div class="logo-text">
					<span class="logo-name">TonVault</span>
					<span class="logo-tag">DeFi Aggregator</span>
				</div>
			</a>

			<div class="nav-links" class:open={mobileMenuOpen}>
				{#each navItems as item}
					<a
						href={item.href}
						class="nav-link"
						class:active={$currentPage === item.id}
						onclick={() => handleNav(item.id)}
					>
						<span class="nav-icon">{item.icon}</span>
						<span class="nav-label">{item.label}</span>
					</a>
				{/each}
			</div>

			<div class="nav-actions">
				<div class="network-badge">
					<span class="network-dot"></span>
					<span>TON Mainnet</span>
				</div>
				<button class="btn btn-primary btn-sm connect-btn">
					Connect Wallet
				</button>
				<button class="mobile-toggle" onclick={() => mobileMenuOpen = !mobileMenuOpen}>
					{mobileMenuOpen ? '✕' : '☰'}
				</button>
			</div>
		</div>
	</nav>

	<main class="main-content">
		{@render children()}
	</main>

	<footer class="footer">
		<div class="footer-inner">
			<div class="footer-brand">
				<span class="logo-diamond">◆</span> TonVault
			</div>
			<div class="footer-links">
				<a href="https://ton.org" target="_blank" rel="noopener">TON</a>
				<a href="https://ston.fi" target="_blank" rel="noopener">STON.fi</a>
				<a href="https://dedust.io" target="_blank" rel="noopener">DeDust</a>
				<a href="https://evaa.finance" target="_blank" rel="noopener">Evaa</a>
			</div>
			<div class="footer-copy">Built for TokenTon26 Hackathon &middot; Powered by TON</div>
		</div>
		<div class="footer-line"></div>
	</footer>
</div>

<style>
	.app {
		position: relative;
		z-index: 2;
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}

	/* Navbar */
	.navbar {
		position: sticky;
		top: 0;
		z-index: 50;
		background: rgba(10, 14, 23, 0.8);
		backdrop-filter: blur(20px);
		border-bottom: 1px solid transparent;
		transition: all var(--transition-normal);
	}
	.navbar.scrolled {
		border-bottom-color: var(--border-secondary);
		background: rgba(10, 14, 23, 0.95);
	}
	.nav-inner {
		max-width: 1400px;
		margin: 0 auto;
		padding: 0 1.5rem;
		height: 64px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 2rem;
	}

	/* Logo */
	.logo {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		text-decoration: none;
		flex-shrink: 0;
	}
	.logo-icon {
		width: 36px;
		height: 36px;
		background: var(--gradient-primary);
		border-radius: 10px;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 1.1rem;
		box-shadow: 0 0 16px rgba(0, 212, 170, 0.3);
	}
	.logo-diamond { color: var(--bg-primary); font-weight: 800; }
	.logo-text { display: flex; flex-direction: column; line-height: 1.1; }
	.logo-name { font-size: 1.1rem; font-weight: 800; color: var(--text-primary); letter-spacing: -0.02em; }
	.logo-tag { font-size: 0.6rem; color: var(--text-tertiary); font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; }

	/* Nav links */
	.nav-links {
		display: flex;
		align-items: center;
		gap: 0.25rem;
	}
	.nav-link {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.5rem 0.875rem;
		border-radius: var(--radius-sm);
		color: var(--text-secondary);
		font-size: 0.875rem;
		font-weight: 500;
		text-decoration: none;
		transition: all var(--transition-fast);
		white-space: nowrap;
	}
	.nav-link:hover { color: var(--text-primary); background: var(--bg-tertiary); }
	.nav-link.active {
		color: var(--accent-primary);
		background: rgba(0, 212, 170, 0.08);
	}
	.nav-icon { font-size: 1rem; }

	/* Nav actions */
	.nav-actions {
		display: flex;
		align-items: center;
		gap: 0.75rem;
		flex-shrink: 0;
	}
	.network-badge {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		padding: 0.375rem 0.75rem;
		background: rgba(0, 212, 170, 0.06);
		border: 1px solid rgba(0, 212, 170, 0.15);
		border-radius: 100px;
		font-size: 0.75rem;
		color: var(--accent-primary);
		font-weight: 500;
	}
	.network-dot {
		width: 6px;
		height: 6px;
		background: var(--accent-primary);
		border-radius: 50%;
		animation: pulse 2s infinite;
	}
	.mobile-toggle {
		display: none;
		background: none;
		border: none;
		color: var(--text-primary);
		font-size: 1.5rem;
		cursor: pointer;
	}

	/* Main */
	.main-content {
		flex: 1;
		max-width: 1400px;
		margin: 0 auto;
		padding: 2rem 1.5rem;
		width: 100%;
	}

	/* Footer */
	.footer {
		margin-top: auto;
		border-top: 1px solid var(--border-secondary);
		background: rgba(10, 14, 23, 0.6);
	}
	.footer-inner {
		max-width: 1400px;
		margin: 0 auto;
		padding: 2rem 1.5rem;
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 1rem;
	}
	.footer-brand {
		font-weight: 700;
		font-size: 1rem;
		color: var(--text-primary);
	}
	.footer-brand .logo-diamond { color: var(--accent-primary); }
	.footer-links {
		display: flex;
		gap: 1.5rem;
	}
	.footer-links a {
		color: var(--text-tertiary);
		font-size: 0.8rem;
		transition: color var(--transition-fast);
	}
	.footer-links a:hover { color: var(--accent-primary); }
	.footer-copy {
		font-size: 0.75rem;
		color: var(--text-tertiary);
	}
	.footer-line {
		height: 2px;
		background: var(--gradient-primary);
		animation: growWidth 1.5s ease-out both;
	}

	/* Connect button glow */
	.connect-btn {
		position: relative;
	}
	.connect-btn::after {
		content: '';
		position: absolute;
		inset: -2px;
		background: var(--gradient-primary);
		border-radius: var(--radius-sm);
		z-index: -1;
		opacity: 0;
		filter: blur(8px);
		transition: opacity var(--transition-normal);
	}
	.connect-btn:hover::after { opacity: 0.5; }

	/* Mobile */
	@media (max-width: 768px) {
		.nav-links {
			display: none;
			position: absolute;
			top: 64px;
			left: 0;
			right: 0;
			flex-direction: column;
			background: var(--bg-secondary);
			border-bottom: 1px solid var(--border-primary);
			padding: 0.5rem;
		}
		.nav-links.open { display: flex; }
		.network-badge { display: none; }
		.mobile-toggle { display: block; }
		.main-content { padding: 1rem; }
		.footer-inner { flex-direction: column; text-align: center; }
	}
</style>
