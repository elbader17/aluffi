<script lang="ts">
    import { session } from "$lib/stores";
    import { get, post } from "$lib/api";

    let tokenInput = '';
    let canje = null;
    let excludedIds = new Set();
    let isLoading = false;
    let error = null;
    let success = null;

    async function handleSearchToken() {
        isLoading = true;
        error = null;
        success = null;
        canje = null;
        try {
            const token = $session.jwt;
            canje = await get(`operador/canje/token/${tokenInput}`, token);
            excludedIds.clear();
        } catch (e) {
            error = e.message;
        } finally {
            isLoading = false;
        }
    }

    function handleExclude(descuentoId, checked) {
        if (!checked) {
            excludedIds.add(descuentoId);
        } else {
            excludedIds.delete(descuentoId);
        }
        excludedIds = excludedIds; // Trigger reactivity
    }

    async function handleConfirm() {
        isLoading = true;
        error = null;
        success = null;
        try {
            const token = $session.jwt;
            const idsExcluidos = Array.from(excludedIds);
            await post(`operador/canje/${canje.id}/confirmar`, { idsExcluidos }, token);
            success = "Canje confirmado exitosamente.";
            canje = null; // Reset view
        } catch (e) {
            error = e.message;
        } finally {
            isLoading = false;
        }
    }

    async function handleCancel() {
        isLoading = true;
        error = null;
        success = null;
        try {
            const token = $session.jwt;
            await post(`operador/canje/${canje.id}/cancelar`, {}, token);
            success = "Canje cancelado.";
            canje = null; // Reset view
        } catch (e) {
            error = e.message;
        } finally {
            isLoading = false;
        }
    }

</script>

<svelte:head>
    <title>Canjear Descuentos</title>
</svelte:head>

<h1>Canjear Descuentos de Productor</h1>

{#if !canje}
    <div class="card">
        <h2>Buscar Token de Canje</h2>
        <form on:submit|preventDefault={handleSearchToken} class="search-form">
            <input type="text" bind:value={tokenInput} placeholder="TOKEN" maxlength="6" class="token-input" />
            <button type="submit" disabled={isLoading || !tokenInput}>
                {isLoading ? 'Buscando...' : 'Buscar'}
            </button>
        </form>
        {#if error}<p class="error">{error}</p>{/if}
        {#if success}<p class="success">{success}</p>{/if}
    </div>
{:else}
    <div class="card">
        <h2>Detalles del Canje</h2>
        <p><strong>Productor:</strong> {canje.productor.name} ({canje.productor.email})</p>
        
        <h3>Descuentos a Canjear</h3>
        <p>Desmarque los descuentos que el productor NO desea utilizar en esta ocasión.</p>
        
        <div class="descuento-list">
            {#each canje.descuentos as d (d.id)}
                <div class="descuento-item">
                    <input type="checkbox" id={`d-${d.id}`} checked on:change={(e) => handleExclude(d.id, e.currentTarget.checked)}>
                    <label for={`d-${d.id}`}>
                        <span class="producto-nombre">{d.config.producto.nombre}</span>
                        <span class="tipo-monto">
                            {d.config.tipo === 'PORCENTAJE' ? `${d.config.monto}%` : `$${d.config.monto}`}
                        </span>
                    </label>
                </div>
            {/each}
        </div>

        <div class="actions">
            <button class="btn-cancel" on:click={handleCancel} disabled={isLoading}>Cancelar Canje</button>
            <button class="btn-confirm" on:click={handleConfirm} disabled={isLoading}>
                {isLoading ? 'Confirmando...' : `Confirmar ${canje.descuentos.length - excludedIds.size} Descuento(s)`}
            </button>
        </div>
    </div>
{/if}

<style>
    .card { background-color: #fff; padding: 1.5rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
    .search-form { display: flex; gap: 0.5rem; margin: 1rem 0; }
    .token-input { flex-grow: 1; font-size: 1.2rem; text-transform: uppercase; padding: 0.5rem; }
    .descuento-list { display: flex; flex-direction: column; gap: 1rem; margin: 1.5rem 0; }
    .descuento-item { display: flex; align-items: center; gap: 1rem; padding: 1rem; border: 1px solid #eee; border-radius: 5px; }
    .descuento-item input { width: 20px; height: 20px; }
    .descuento-item label { display: flex; justify-content: space-between; width: 100%; cursor: pointer; }
    .producto-nombre { font-weight: bold; }
    .tipo-monto { background-color: var(--primary-color); color: white; padding: 0.2rem 0.5rem; border-radius: 4px; }
    .actions { margin-top: 1.5rem; display: flex; justify-content: space-between; }
    .btn-confirm { background-color: #28a745; color: white; }
    .btn-cancel { background-color: #dc3545; color: white; }
    .error { color: var(--error-color); }
    .success { color: green; }
    button { padding: 0.75rem 1.5rem; border: none; border-radius: 4px; cursor: pointer; }
    button:disabled { background-color: #ccc; }
</style>
