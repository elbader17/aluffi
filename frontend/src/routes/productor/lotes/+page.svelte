<script lang="ts">
	import { onMount } from 'svelte';
	import { get } from '$lib/api';
	import { session } from '$lib/stores';

	let lotes = [];
	let error = '';
	let loading = true;

	onMount(async () => {
		try {
			const response = await get('productor/lotes', $session.jwt);
			lotes = response;
		} catch (e: any) {
			error = 'No se pudieron cargar los lotes.';
		} finally {
			loading = false;
		}
	});
</script>

<svelte:head>
	<title>Mis Lotes - PuntoAgro</title>
</svelte:head>

<div class="container">
	<h2>Mis Lotes</h2>

	{#if loading}
		<p>Cargando...</p>
	{:else if error}
		<p class="error">{error}</p>
	{:else if lotes.length === 0}
		<p>Aún no has registrado lotes.</p>
	{:else}
		<ul class="lote-list">
			{#each lotes as lote}
				<li>
					<div class="info">
						<h4>Lote #{lote.id}</h4>
						<span>Punto de Compra: {lote.puntoDeCompra.nombre}</span>
						<span>Registrado: {new Date(lote.createdAt).toLocaleDateString()}</span>
						<span class="status" class:creado={lote.estado === 'CREADO'} class:canjeado={lote.estado === 'CANJEADO'}>
							{lote.estado}
						</span>
					</div>
					<div class="envases">
						<h5>Envases</h5>
						<ul>
							{#each lote.envases as envase}
								<li>
									{envase.producto.nombre}: {envase.cantidad} unidades
									{#if envase.loteNumero}
										<br>Números de Lote: {envase.loteNumero}
									{/if}
								</li>
							{/each}
						</ul>
					</div>
					<div class="token">
						<h5>Token</h5>
						{#if lote.token}
							<span class="token-code">{lote.token.token}</span>
						{:else}
							<span>No generado</span>
						{/if}
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</div>

<style>
	.container {
		max-width: 1200px;
		margin: 2rem auto;
		padding: 1rem;
	}
	h2 {
		color: var(--primary-color);
		margin-bottom: 1.5rem;
	}
	.lote-list {
		list-style: none;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}
	.lote-list > li {
		display: flex;
		flex-direction: column; /* Mobile-first: stack sections vertically */
		gap: 1rem;
		padding: 1.5rem;
		background-color: #fff;
		border-radius: 8px;
		box-shadow: 0 4px 12px rgba(0,0,0,0.08);
		border: 1px solid #eee;
	}
	.info, .envases, .token {
		flex: 1; /* Allow sections to grow */
	}

	.info h4 {
		margin: 0 0 1rem 0;
		color: var(--secondary-color);
	}
	.info span {
		display: block;
		font-size: 0.9rem;
		color: #666;
		margin-bottom: 0.5rem;
	}
	.status {
		font-weight: bold;
		padding: 0.3rem 0.6rem;
		border-radius: 15px;
		color: white;
		display: inline-block;
		margin-top: 0.5rem;
		font-size: 0.8rem;
	}
	.status.CREADO { background-color: #FFC107; }
	.status.APROBADO { background-color: #4CAF50; }
	.status.RECHAZADO { background-color: #F44336; }
	.status.CANJEADO { background-color: #2196F3; }

	.envases h5, .token h5 {
		margin: 0 0 1rem 0;
		color: var(--secondary-color);
	}
	.envases ul {
		list-style: none;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}
	.envases ul li {
		background-color: #f9f9f9;
		padding: 0.8rem;
		border-radius: 4px;
		font-size: 0.9rem;
		color: #444;
	}
	.token-code {
		font-family: monospace;
		font-size: 1.8rem;
		font-weight: bold;
		color: var(--primary-color);
		background: #f0f0f0;
		padding: 0.5rem 1rem;
		border-radius: 5px;
		display: inline-block;
	}

	/* Desktop layout */
	@media (min-width: 768px) {
		.lote-list > li {
			flex-direction: row; /* Side-by-side layout */
			justify-content: space-between;
			align-items: flex-start;
		}
		.info { flex: 2; } /* Give more space to info */
		.envases { flex: 3; } /* Most space to envases list */
		.token { flex: 1.5; text-align: center; }
	}
</style>