<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { session } from '$lib/stores'; // Import session store
	import { goto } from '$app/navigation'; // Import goto for redirection

	onMount(() => {
		if ('serviceWorker' in navigator) {
			navigator.serviceWorker.register('/service-worker.js');
		}
	});

	let { children } = $props();

	function handleLogout() {
		session.set({ jwt: null, user: null }); // Clear session
		goto('/'); // Redirect to home
	}
	function getDashboardUrl() {
		if (!$session.user) return '/';
		switch ($session.user.role) {
			case 'ADMIN':
				return '/admin';
			case 'OPERADOR':
				return '/operador';
			case 'PRODUCTOR':
				return '/productor';
			default:
				return '/';
		}
	}
</script>

<svelte:head>
	<title>PuntoAgro</title>
	<link rel="manifest" href="/manifest.json" />
	<link rel="icon" href="/logo.svg" />
</svelte:head>

<header>
	<a href={getDashboardUrl()} class="logo">
		<img src="/logo.svg" alt="PuntoAgro Logo" />
		<h1>PuntoAgro</h1>
	</a>
	<nav>
		{#if $session.user}
			<span>Hola, {$session.user.name || $session.user.email}</span>
			<button on:click={handleLogout}>Cerrar Sesión</button>
		{:else}
			<a href="/login">Iniciar Sesión</a>
			<a href="/registro">Registro</a>
		{/if}
	</nav>
</header>

<main>
	{@render children?.()}
</main>

<style>
	header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1rem 2rem;
		background-color: #fff;
		box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
	}

	.logo {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		color: var(--primary-color);
		text-decoration: none; /* Ensure logo is not underlined */
	}

	.logo img {
		height: 40px;
	}

	h1 {
		font-size: 1.5rem;
		margin: 0;
	}

	nav {
		display: flex;
		align-items: center;
		gap: 1rem;
	}

	nav a, nav button {
		font-weight: 500;
		padding: 0.5rem 1rem;
		border-radius: 5px;
		transition: background-color 0.2s;
		cursor: pointer;
		border: none;
		background: none;
		color: var(--text-color);
		text-decoration: none;
	}

	nav a:hover, nav button:hover {
		background-color: #f0f0f0;
	}

	main {
		padding: 2rem;
	}

	/* Responsive Styles */
	@media (max-width: 768px) {
		header {
			flex-direction: column;
			gap: 1.5rem;
		}
		nav {
			width: 100%;
		}
		nav span {
			display: block;
			text-align: center;
			margin-bottom: 0.5rem;
		}
		nav a, nav button {
			display: block;
			width: 100%;
			text-align: center;
			box-sizing: border-box; /* Ensure padding doesn't break layout */
		}
	}
</style>
