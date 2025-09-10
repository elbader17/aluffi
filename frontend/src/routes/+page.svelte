<svelte:head>
	<title>Bienvenido a PuntoAgro</title>
</svelte:head>

<div class="container">
	<h2>Bienvenido a PuntoAgro</h2>
	<p>
		La plataforma para conectar a productores con centros de reciclaje de envases de agroquímicos.
	</p>
	<p>
		Registra tus envases, obtén descuentos y contribuye a un campo más limpio.
	</p>
	<div class="actions">
		<a href="/registro" class="btn primary">Crear Cuenta</a>
		<a href="/login" class="btn">Iniciar Sesión</a>
	</div>
</div>

<style>
	.container {
		text-align: center;
		max-width: 600px;
		margin: 4rem auto;
	}

	h2 {
		font-size: 2.5rem;
		color: var(--primary-color);
		margin-bottom: 1rem;
	}

	p {
		font-size: 1.2rem;
		line-height: 1.6;
		margin-bottom: 2rem;
	}

	.actions {
		display: flex;
		justify-content: center;
		gap: 1rem;
	}

	.btn {
		padding: 0.8rem 1.5rem;
		border: 1px solid var(--primary-color);
		border-radius: 5px;
		font-weight: 500;
		transition: all 0.2s;
	}

	.btn.primary {
		background-color: var(--primary-color);
		color: white;
	}

	.btn:hover {
		transform: translateY(-2px);
		box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
	}
</style>
