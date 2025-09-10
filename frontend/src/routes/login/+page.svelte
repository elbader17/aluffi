<script lang="ts">
	import { post } from '$lib/api';
	import { goto } from '$app/navigation';
	import { session } from '$lib/stores';

	let email = '';
	let password = '';
	let error = '';
	let loading = false;

	async function handleSubmit() {
		loading = true;
		error = '';
		try {
			const response = await post('auth/login', {
				email,
				password
			});
			
			session.set({
				jwt: response.token,
				user: response.user
			});

			// Redirect based on role
			if (response.user.role === 'PRODUCTOR') {
				goto('/productor');
			} else if (response.user.role === 'OPERADOR') {
				goto('/operador');
			} else if (response.user.role === 'ADMIN') {
				goto('/admin');
			} else {
				goto('/');
			}

		} catch (e: any) {
			error = e.message;
		} finally {
			loading = false;
		}
	}
</script>

<svelte:head>
	<title>Iniciar Sesión - PuntoAgro</title>
</svelte:head>

<div class="container">
	<h2>Iniciar Sesión</h2>
	<form on:submit|preventDefault={handleSubmit}>
		<label>
			Email
			<input type="text" bind:value={email} required />
		</label>
		<label>
			Contraseña
			<input type="password" bind:value={password} required />
		</label>

		{#if error}
			<p class="error">{error}</p>
		{/if}

		<button type="submit" disabled={loading}>
			{loading ? 'Iniciando...' : 'Iniciar Sesión'}
		</button>
	</form>
</div>

<style>
	:global(*) { box-sizing: border-box; }
	.container {
		max-width: 400px;
		margin: 2rem auto;
		padding: 1rem;
		border: 1px solid #ddd;
		border-radius: 8px;
		background-color: #fff;
		box-shadow: 0 4px 8px rgba(0,0,0,0.1);
	}
	h2 {
		text-align: center;
		color: var(--primary-color);
		margin-bottom: 1.5rem;
	}
	form {
		display: flex;
		flex-direction: column;
		gap: 1rem;
	}
	input {
		width: 100%;
		padding: 0.8rem;
		border: 1px solid #ccc;
		border-radius: 4px;
	}
	button {
		padding: 0.8rem;
		background-color: var(--primary-color);
		color: white;
		border: none;
		border-radius: 5px;
		font-size: 1rem;
		cursor: pointer;
	}
	button:disabled {
		background-color: #ccc;
	}
	.error {
		color: #D8000C;
		background-color: #FFD2D2;
		border: 1px solid #D8000C;
		padding: 0.8rem;
		border-radius: 4px;
		text-align: center;
		margin-top: 1rem;
	}

	@media (min-width: 480px) {
		.container {
			padding: 2rem;
		}
	}
</style>