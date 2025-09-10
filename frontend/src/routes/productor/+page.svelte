<script lang="ts">
	import { session } from '$lib/stores';
</script>

<svelte:head>
	<title>Panel de Productor - PuntoAgro</title>
</svelte:head>

<div class="container">
	<h2>Bienvenido, {$session.user?.name || $session.user?.email}!</h2>
	<p>Este es tu panel de control. Desde aquí puedes gestionar tus envases y descuentos.</p>
	
	<div class="dashboard-nav">
		<a href="/productor/registrar-envase" class="card">
			<h3>Registrar Nuevo Envase</h3>
			<p>Inicia el proceso de reciclaje registrando un nuevo envase.</p>
		</a>
		<a href="/productor/lotes" class="card">
			<h3>Mis Lotes</h3>
			<p>Consulta el historial de tus lotes y sus estados.</p>
		</a>
	</div>
</div>

<style>
	.container {
		max-width: 800px;
		margin: 0 auto;
	}
	h2 {
		color: var(--primary-color);
		margin-bottom: 1rem;
	}
	.dashboard-nav {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 1.5rem;
		margin-top: 2rem;
	}
	.card {
		display: block;
		padding: 1.5rem;
		border: 1px solid #ddd;
		border-radius: 5px;
		background-color: #fff;
		transition: all 0.2s;
		color: var(--text-color);
	}
	.card:hover {
		transform: translateY(-5px);
		box-shadow: 0 4px 12px rgba(0,0,0,0.1);
	}
	.card h3 {
		margin: 0 0 0.5rem 0;
		color: var(--secondary-color);
	}
</style>