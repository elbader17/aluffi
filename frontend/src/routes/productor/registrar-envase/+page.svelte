<script lang="ts">
	import { onMount } from 'svelte';
	import { get, post } from '$lib/api';
	import { session } from '$lib/stores';

	let puntosDeCompra = [];
	let productos = []; // Will be fetched from backend

	let puntoDeCompraId = ''; // Re-added
	let envases = [{ productoId: '', cantidad: 1, loteNumeros: [''] }]; // Changed to loteNumeros array

	let error = '';
	let loading = false;
	let generatedToken = '';

	let showNewPuntoDeCompraForm = false;
	let newPuntoDeCompra = {
		nombre: '',
		direccion: '',
		cuit: '',
		latitud: null,
		longitud: null,
	};
	let newPuntoDeCompraError = '';
	let newPuntoDeCompraLoading = false;

	onMount(async () => {
		try {
			const responsePuntos = await get('productor/puntos-de-venta', $session.jwt);
			puntosDeCompra = responsePuntos;

			const responseProductos = await get('productor/productos', $session.jwt); // Assuming this endpoint exists
			productos = responseProductos;
		} catch (e: any) {
			error = 'No se pudieron cargar los puntos de compra o productos.';
		}
	});

	function addEnvase() {
		envases = [...envases, { productoId: '', cantidad: 1, loteNumeros: [''] }]; // Changed to loteNumeros array
	}

	function updateLoteNumeros(envase: any) {
		// Ensure loteNumeros array has the correct size based on cantidad
		const newLoteNumeros = [];
		for (let i = 0; i < envase.cantidad; i++) {
			newLoteNumeros[i] = envase.loteNumeros[i] || '';
		}
		envase.loteNumeros = newLoteNumeros;
	}

	async function handleSubmit() {
		loading = true;
		error = '';
		generatedToken = '';
		try {
			console.log('Sending puntoDeCompraId:', puntoDeCompraId); // Re-added console.log
			const response = await post('productor/lotes', {
				puntoDeCompraId,
				envases: envases.filter(e => e.productoId && e.cantidad > 0).map(e => ({
					...e,
					loteNumero: e.loteNumeros.join(', ') // Concatenate loteNumeros for backend
				}))
			}, $session.jwt);

			const tokenResponse = await post(`productor/lotes/${response.id}/token`, {}, $session.jwt);
			generatedToken = tokenResponse.token;
			
			puntoDeCompraId = ''; // Re-added
			envases = [{ productoId: '', cantidad: 1, loteNumero: '' }];

		} catch (e: any) {
			error = e.message;
		} finally {
			loading = false;
		}
	}

	async function handleNewPuntoDeCompraSubmit() {
		newPuntoDeCompraLoading = true;
		newPuntoDeCompraError = '';
		try {
			const response = await post('productor/puntos-de-venta', newPuntoDeCompra, $session.jwt);
			puntosDeCompra = [...puntosDeCompra, response];
			puntoDeCompraId = response.id; // Select the newly created point of sale
			newPuntoDeCompra = { nombre: '', direccion: '', cuit: '', latitud: null, longitud: null };
			showNewPuntoDeCompraForm = false;
		} catch (e: any) {
			newPuntoDeCompraError = e.message;
		} finally {
			newPuntoDeCompraLoading = false;
		}
	}
</script>

<svelte:head>
	<title>Registrar Envase - PuntoAgro</title>
</svelte:head>

<style>
	.container {
		max-width: 800px;
		margin: 2rem auto;
		padding: 1rem;
	}

	h2 {
		text-align: center;
		margin-bottom: 1.5rem;
	}

	form {
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
	}

	label {
		font-weight: bold;
		display: block;
		margin-bottom: 0.5rem;
	}

	input,
	select,
	button {
		width: 100%;
		padding: 0.8rem;
		border: 1px solid #ccc;
		border-radius: 4px;
		font-size: 1rem;
		box-sizing: border-box;
	}

	button {
		cursor: pointer;
		transition: background-color 0.3s ease;
		background-color: var(--primary-color);
		color: white;
		border: none;
	}

	button.secondary {
		background-color: #6c757d;
	}

	button:disabled {
		background-color: #cccccc;
		cursor: not-allowed;
	}

	.error {
		color: #d9534f;
		background-color: #f2dede;
		border: 1px solid #ebccd1;
		padding: 0.75rem;
		border-radius: 4px;
		text-align: center;
	}

	.token-display {
		text-align: center;
		padding: 2rem;
		background-color: #e6ffe6;
		border: 1px solid #4CAF50;
		border-radius: 8px;
		margin-top: 1.5rem;
	}

	.token-display .token {
		font-size: 2rem;
		font-weight: bold;
		color: var(--primary-color);
		margin: 1rem 0;
		padding: 0.5rem;
		border: 2px dashed var(--primary-color);
		display: inline-block;
		background-color: #f0f8ff;
	}

	fieldset {
		border: 1px solid #ddd;
		border-radius: 8px;
		padding: 1.5rem;
		background-color: #f9f9f9;
	}

	legend {
		font-size: 1.2rem;
		font-weight: bold;
		padding: 0 0.5rem;
	}

	.envase-row {
		display: grid;
		gap: 1rem;
		margin-bottom: 1rem;
		align-items: flex-start;
		/* Mobile-first: single column */
		grid-template-columns: 1fr;
	}

	.lote-numeros-inputs {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
	}

	/* Desktop layout for envase row */
	@media (min-width: 768px) {
		.envase-row {
			/* Product, Quantity, Lote Numbers */
			grid-template-columns: 2fr 1fr 2fr;
			align-items: center;
		}
	}

	/* General form layout adjustments for desktop */
	@media (min-width: 600px) {
		.form-grid {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: 1.5rem;
		}
	}
</style>

<div class="container">
	<h2>Registrar Nuevo Lote de Envases</h2>
	
	{#if generatedToken}
		<div class="token-display">
			<h3>¡Lote registrado con éxito!</h3>
			<p>Presenta el siguiente token en el mostrador:</p>
			<div class="token">{generatedToken}</div>
			<button on:click={() => generatedToken = ''}>Registrar otro lote</button>
		</div>
	{:else}
		<form on:submit|preventDefault={handleSubmit}>
			<label>
				¿Dónde lo compró?
				<select bind:value={puntoDeCompraId} required>
					<option value="" disabled>Seleccione un punto de compra</option>
					{#each puntosDeCompra as p}
						<option value={p.id}>{p.nombre}</option>
					{/each}
				</select>
			</label>
			<button type="button" on:click={() => showNewPuntoDeCompraForm = !showNewPuntoDeCompraForm}>
				{showNewPuntoDeCompraForm ? 'Cancelar Nuevo Punto de Compra' : 'Registrar Nuevo Punto de Compra'}
			</button>

			{#if showNewPuntoDeCompraForm}
				<fieldset>
					<legend>Nuevo Punto de Compra</legend>
					<div class="form-grid">
						<label>
							Nombre del Establecimiento
							<input type="text" bind:value={newPuntoDeCompra.nombre} required />
						</label>
						<label>
							Dirección
							<input type="text" bind:value={newPuntoDeCompra.direccion} required />
						</label>
						<label>
							CUIT (Opcional)
							<input type="text" bind:value={newPuntoDeCompra.cuit} />
						</label>
						<label>
							Latitud (Opcional)
							<input type="number" bind:value={newPuntoDeCompra.latitud} />
						</label>
						<label>
							Longitud (Opcional)
							<input type="number" bind:value={newPuntoDeCompra.longitud} />
						</label>
					</div>
					{#if newPuntoDeCompraError}
						<p class="error">{newPuntoDeCompraError}</p>
					{/if}
					<button type="button" on:click={handleNewPuntoDeCompraSubmit} disabled={newPuntoDeCompraLoading} class="secondary">
						{newPuntoDeCompraLoading ? 'Guardando...' : 'Guardar Nuevo Punto de Compra'}
					</button>
				</fieldset>
			{/if}

			<fieldset>
				<legend>Envases</legend>
				{#each envases as envase, i}
					<div class="envase-row">
						<select bind:value={envase.productoId} required>
							<option value="" disabled>Seleccione un producto</option>
							{#each productos as p}
								<option value={p.id}>{p.nombre}</option>
							{/each}
						</select>
						<input type="number" min="1" bind:value={envase.cantidad} on:input={() => updateLoteNumeros(envase)} required />
						<div class="lote-numeros-inputs">
							{#each Array(envase.cantidad) as _, j}
								<input type="text" bind:value={envase.loteNumeros[j]} placeholder={`Número de Lote ${j + 1}`} required />
							{/each}
						</div>
					</div>
				{/each}
				<button type="button" on:click={addEnvase}>Añadir otro envase</button>
			</fieldset>

			{#if error}
				<p class="error">{error}</p>
			{/if}

			<button type="submit" disabled={loading}>
				{loading ? 'Registrando...' : 'Generar Token'}
			</button>
		</form>
	{/if}
</div>
