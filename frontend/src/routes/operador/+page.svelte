<script lang="ts">
	import { get, post, put } from '$lib/api';
	import { session } from '$lib/stores';

	let token = '';
	let error = '';
	let success = '';
	let loading = false;
	let loteEncontrado: any = null;

	async function handleSearch() {
		loading = true;
		error = '';
		success = '';
		loteEncontrado = null;

		try {
			// Usamos la nueva ruta del backend
			const response = await get(`operador/lotes/token/${token}`, $session.jwt);
			// Inicializamos cantidadCorregida si es null para facilitar el binding
			response.envases = response.envases.map((e: any) => ({
				...e,
				cantidadCorregida: e.cantidadCorregida ?? e.cantidad
			}));
			loteEncontrado = response;
		} catch (e: any) {
			error = 'No se encontró ningún lote con ese token o el token ha expirado.';
		} finally {
			loading = false;
		}
	}

	async function handleSaveChanges() {
		loading = true;
		error = '';
		success = '';
		try {
			const envasesToUpdate = loteEncontrado.envases.map((e: any) => ({
				id: e.id,
				cantidadCorregida: e.cantidadCorregida,
				loteNumero: e.loteNumero
			}));
			await put(`operador/lotes/${loteEncontrado.id}`, { envases: envasesToUpdate }, $session.jwt);
			success = 'Cambios guardados correctamente.';
		} catch (e: any) {
			error = 'Error al guardar los cambios.';
		} finally {
			loading = false;
		}
	}

	async function handleApprove() {
		loading = true;
		error = '';
		success = '';
		try {
			const response = await post(`operador/lotes/${loteEncontrado.id}/aprobar`, {}, $session.jwt);
			loteEncontrado.estado = response.lote.estado;
			success = 'Lote aprobado exitosamente.';
		} catch (e: any) {
			error = 'Error al aprobar el lote.';
		} finally {
			loading = false;
		}
	}

	async function handleReject() {
		loading = true;
		error = '';
		success = '';
		try {
			const response = await post(`operador/lotes/${loteEncontrado.id}/rechazar`, {}, $session.jwt);
			loteEncontrado.estado = response.lote.estado;
			success = 'Lote rechazado exitosamente.';
		} catch (e: any) {
			error = 'Error al rechazar el lote.';
		} finally {
			loading = false;
		}
	}

	function reset() {
		token = '';
		loteEncontrado = null;
		error = '';
		success = '';
	}
</script>

<svelte:head>
	<title>Panel de Operador</title>
</svelte:head>

<div class="container">
	<h2>Gestión de Lotes de Envases</h2>

	{#if !loteEncontrado}
		<p>Introduce el token del productor para buscar y gestionar un lote.</p>
		<form on:submit|preventDefault={handleSearch} class="search-form">
			<input type="text" bind:value={token} placeholder="EJ: ABCXYZ" maxlength="6" class="token-input" />
			<button type="submit" disabled={loading}>{loading ? 'Buscando...' : 'Buscar Lote'}</button>
		</form>
	{:else}
		<div class="details">
			<button class="reset-btn" on:click={reset}>← Buscar otro lote</button>
			<h3>Detalles del Lote</h3>
			<ul>
				<li><strong>Productor:</strong> {loteEncontrado.productor.name} ({loteEncontrado.productor.email})</li>
				<li><strong>Punto de Compra:</strong> {loteEncontrado.puntoDeCompra.nombre}</li>
				<li><strong>Estado:</strong> 
					<span class="status" class:creado={loteEncontrado.estado === 'CREADO'} class:aprobado={loteEncontrado.estado === 'APROBADO'} class:rechazado={loteEncontrado.estado === 'RECHAZADO'}>
						{loteEncontrado.estado}
					</span>
				</li>
			</ul>
			
			<h4>Corrección de Envases</h4>
			<table class="envases-table">
				<thead>
					<tr>
						<th>Producto</th>
						<th>Cantidad Declarada</th>
						<th>Cantidad Corregida</th>
						<th>Código de Lote</th>
					</tr>
				</thead>
				<tbody>
					{#each loteEncontrado.envases as envase, i}
						<tr>
							<td data-label="Producto">{envase.producto.nombre}</td>
							<td data-label="Cantidad Declarada">{envase.cantidad}</td>
							<td data-label="Cantidad Corregida">
								<input 
									type="number" 
									bind:value={envase.cantidadCorregida} 
									disabled={loteEncontrado.estado !== 'CREADO'} 
									min="0"
								/>
							</td>
							<td data-label="Código de Lote">
								<input 
									type="text" 
									bind:value={envase.loteNumero} 
									disabled={loteEncontrado.estado !== 'CREADO'} 
								/>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>

			{#if loteEncontrado.estado === 'CREADO'}
				<div class="actions">
					<button class="save-btn" on:click={handleSaveChanges} disabled={loading}>
						{loading ? 'Guardando...' : 'Guardar Cambios'}
					</button>
					<button class="approve-btn" on:click={handleApprove} disabled={loading}>
						{loading ? 'Aprobando...' : 'Aprobar Lote'}
					</button>
					<button class="reject-btn" on:click={handleReject} disabled={loading}>
						{loading ? 'Rechazando...' : 'Rechazar Lote'}
					</button>
				</div>
			{:else}
				<p class="info">Este lote ya ha sido procesado y no se puede modificar.</p>
			{/if}
		</div>
	{/if}

	{#if error}
		<p class="error">{error}</p>
	{/if}
	{#if success}
		<p class="success">{success}</p>
	{/if}
</div>

<style>
	.container { max-width: 800px; margin: 2rem auto; padding: 1rem; }
	h2 { color: var(--primary-color); margin-bottom: 1.5rem; }
	.search-form { display: flex; gap: 0.5rem; margin-bottom: 2rem; }
	.token-input { flex-grow: 1; font-size: 1.2rem; text-transform: uppercase; padding: 0.5rem; }
	.details { border: 1px solid #ccc; padding: 1.5rem; border-radius: 8px; background: #f9f9f9; }
	.details ul { list-style: none; padding: 0; margin: 1rem 0; }
	.details li { padding: 0.5rem 0; }
	.status { font-weight: bold; text-transform: uppercase; padding: 0.2rem 0.5rem; border-radius: 4px; color: white; font-size: 0.8rem; }
	.status.creado { background-color: #FFC107; }
	.status.aprobado { background-color: #4CAF50; }
	.status.rechazado { background-color: #F44336; }
	.envases-table { width: 100%; border-collapse: collapse; margin: 1.5rem 0; display: table; }
	.envases-table thead { display: table-header-group; }
	.envases-table tr { display: table-row; }
	.envases-table th, .envases-table td { padding: 0.75rem; text-align: left; border-bottom: 1px solid #ddd; display: table-cell; }
	.envases-table th { background-color: #f2f2f2; }
	.envases-table input { width: 100px; padding: 0.5rem; }
	.actions { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 1rem; margin-top: 1.5rem; }
	.actions button { flex-grow: 1; padding: 0.75rem; font-size: 1rem; border: none; border-radius: 5px; cursor: pointer; min-width: 180px; }
	.save-btn { background-color: #2196F3; color: white; }
	.approve-btn { background-color: #4CAF50; color: white; }
	.reject-btn { background-color: #F44336; color: white; }
	.reset-btn { float: right; background: none; border: none; color: var(--primary-color); cursor: pointer; }
	.info { text-align: center; margin: 1rem 0; padding: 1rem; background-color: #eee; border-radius: 5px; }
	.error { color: red; text-align: center; margin-top: 1rem; }
	.success { color: green; text-align: center; margin-top: 1rem; }

	/* Responsive Styles */
	@media (max-width: 768px) {
		.search-form {
			flex-direction: column;
		}
		.actions {
			flex-direction: column;
		}
		.actions button {
			width: 100%;
		}
		.reset-btn {
			float: none;
			display: block;
			text-align: center;
			margin-bottom: 1rem;
		}
	}

	@media (max-width: 600px) {
		/* Transform table to card-like display */
		.envases-table thead {
			display: none; /* Hide table headers */
		}
		.envases-table tr {
			display: block;
			border: 1px solid #ddd;
			border-radius: 5px;
			margin-bottom: 1rem;
			padding: 1rem;
		}
		.envases-table td {
			display: block;
			text-align: right; /* Align content to the right */
			border-bottom: none;
			position: relative;
			padding-left: 50%; /* Make space for the label */
		}
		.envases-table td::before {
			content: attr(data-label);
			position: absolute;
			left: 0.5rem;
			width: 45%;
			padding-right: 1rem;
			text-align: left;
			font-weight: bold;
		}
		.envases-table input {
			width: 100%;
		}
	}
</style>