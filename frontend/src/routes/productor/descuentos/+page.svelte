<script lang="ts">
    import { onMount } from "svelte";
    import { session } from "$lib/stores";
    import { get, post } from "$lib/api";

    let descuentos = [];
    let selectedDescuentos = new Set();
    let generatedCanje = null;
    let isLoading = true;
    let error = null;

    async function fetchDescuentos() {
        try {
            isLoading = true;
            const token = $session.jwt;
            descuentos = await get('productor/descuentos', token);
        } catch (e) {
            error = e.message;
        } finally {
            isLoading = false;
        }
    }

    function handleSelect(descuentoId, checked) {
        if (checked) {
            selectedDescuentos.add(descuentoId);
        } else {
            selectedDescuentos.delete(descuentoId);
        }
        selectedDescuentos = selectedDescuentos; // Trigger reactivity
    }

    async function handleGenerateToken() {
        if (selectedDescuentos.size === 0) {
            alert('Por favor, seleccione al menos un descuento para canjear.');
            return;
        }

        try {
            const token = $session.jwt;
            const descuentoIds = Array.from(selectedDescuentos);
            generatedCanje = await post('productor/descuentos/generar-token', { descuentoIds }, token);
        } catch (e) {
            alert(e.message);
        }
    }

    onMount(fetchDescuentos);
</script>

<svelte:head>
    <title>Mis Descuentos</title>
</svelte:head>

<h1>Mis Descuentos para Canjear</h1>

{#if generatedCanje}
    <div class="card token-card">
        <h2>Token de Canje Generado</h2>
        <p>Presenta este token a un operador para aplicar tus descuentos.</p>
        <div class="token-display">{generatedCanje.token}</div>
        <p><strong>Válido por 24 horas.</strong></p>
        <button on:click={() => { generatedCanje = null; selectedDescuentos.clear(); fetchDescuentos(); }}>Generar otro token</button>
    </div>
{:else}
    <div class="card">
        <h2>Descuentos Disponibles</h2>
        {#if isLoading}
            <p>Cargando...</p>
        {:else if error}
            <p class="error">Error: {error}</p>
        {:else if descuentos.length === 0}
            <p>No tienes descuentos disponibles en este momento.</p>
        {:else}
            <div class="descuento-list">
                {#each descuentos as d (d.id)}
                    <div class="descuento-item">
                        <input type="checkbox" id={`d-${d.id}`} on:change={(e) => handleSelect(d.id, e.currentTarget.checked)}>
                        <label for={`d-${d.id}`}>
                            <span class="producto-nombre">{d.config.producto.nombre}</span>
                            <span class="tipo-monto">
                                {d.config.tipo === 'PORCENTAJE' ? `${d.config.monto}%` : `$${d.config.monto}`}
                            </span>
                            <span class="fecha">Obtenido: {new Date(d.createdAt).toLocaleDateString()}</span>
                        </label>
                    </div>
                {/each}
            </div>
            <div class="actions">
                <button on:click={handleGenerateToken} disabled={selectedDescuentos.size === 0}>
                    Generar Token de Canje ({selectedDescuentos.size} seleccionados)
                </button>
            </div>
        {/if}
    </div>
{/if}

<style>
    .card { background-color: #fff; padding: 1.5rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 2rem; }
    .descuento-list { display: flex; flex-direction: column; gap: 1rem; }
    .descuento-item { display: flex; align-items: center; gap: 1rem; padding: 1rem; border: 1px solid #eee; border-radius: 5px; }
    .descuento-item input { width: 20px; height: 20px; }
    .descuento-item label { display: flex; justify-content: space-between; align-items: center; width: 100%; cursor: pointer; }
    .producto-nombre { font-weight: bold; }
    .tipo-monto { background-color: var(--primary-color); color: white; padding: 0.2rem 0.5rem; border-radius: 4px; }
    .fecha { color: #666; font-size: 0.9rem; }
    .actions { margin-top: 1.5rem; text-align: right; }
    .token-card { text-align: center; }
    .token-display { font-size: 2.5rem; font-weight: bold; letter-spacing: 4px; color: var(--primary-color); background: #f4f4f4; padding: 1rem; margin: 1rem 0; border-radius: 5px; }
    button { background-color: var(--primary-color); color: white; padding: 0.75rem 1.5rem; border: none; border-radius: 4px; cursor: pointer; }
    button:disabled { background-color: #ccc; }
</style>
