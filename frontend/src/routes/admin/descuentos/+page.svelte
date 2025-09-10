<script lang="ts">
    import { onMount } from "svelte";
    import { session } from "$lib/stores";
    import { get, post, put, del } from "$lib/api";

    let configs = [];
    let productos = [];
    let isLoading = true;
    let error = null;

    let newConfig = {
        productoId: null,
        tipo: 'PORCENTAJE',
        monto: 0,
        activo: true
    };

    async function fetchData() {
        try {
            isLoading = true;
            const token = $session.jwt;
            [configs, productos] = await Promise.all([
                get('admin/descuentos-config', token),
                get('admin/productos', token) 
            ]);
        } catch (e) {
            error = e.message;
        } finally {
            isLoading = false;
        }
    }

    async function handleCreateConfig() {
        if (!newConfig.productoId) {
            alert('Debe seleccionar un producto.');
            return;
        }
        try {
            const token = $session.jwt;
            await post('admin/descuentos-config', newConfig, token);
            newConfig = { productoId: null, tipo: 'PORCENTAJE', monto: 0, activo: true };
            await fetchData();
        } catch (e) {
            alert(e.message);
        }
    }
    
    async function handleToggleActivo(config) {
        try {
            const token = $session.jwt;
            await put(`admin/descuentos-config/${config.id}`, { activo: !config.activo }, token);
            await fetchData();
        } catch (e) {
            alert(e.message);
        }
    }

    onMount(fetchData);

</script>

<svelte:head>
    <title>Gestión de Descuentos</title>
</svelte:head>

<h1>Gestión de Descuentos por Producto</h1>

<div class="card">
    <h2>Crear Nueva Configuración de Descuento</h2>
    <form on:submit|preventDefault={handleCreateConfig}>
        <div class="form-group">
            <label for="producto">Producto (Tipo de Envase)</label>
            <select id="producto" bind:value={newConfig.productoId} required>
                <option value={null}>Seleccione un producto</option>
                {#each productos as producto}
                    <option value={producto.id}>{producto.nombre}</option>
                {/each}
            </select>
        </div>
        <div class="form-group">
            <label for="tipo">Tipo de Descuento</label>
            <select id="tipo" bind:value={newConfig.tipo}>
                <option value="PORCENTAJE">Porcentaje (%)</option>
                <option value="UNITARIO">Unitario ($)</option>
            </select>
        </div>
        <div class="form-group">
            <label for="monto">Monto</label>
            <input id="monto" type="number" step="0.01" bind:value={newConfig.monto} required>
        </div>
        <div class="form-group-inline">
            <label for="activo">Activo</label>
            <input id="activo" type="checkbox" bind:checked={newConfig.activo}>
        </div>
        <button type="submit" class="btn-primary">Crear Configuración</button>
    </form>
</div>

<div class="card">
    <h2>Configuraciones Existentes</h2>
    {#if isLoading}
        <p>Cargando...</p>
    {:else if error}
        <p class="error">Error: {error}</p>
    {:else}
        <table>
            <thead>
                <tr>
                    <th>Producto</th>
                    <th>Tipo</th>
                    <th>Monto</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                </tr>
            </thead>
            <tbody>
                {#each configs as config (config.id)}
                    <tr>
                        <td>{config.producto.nombre}</td>
                        <td>{config.tipo}</td>
                        <td>{config.tipo === 'PORCENTAJE' ? `${config.monto}%` : `$${config.monto}`}</td>
                        <td>{config.activo ? 'Activo' : 'Inactivo'}</td>
                        <td>
                            <button on:click={() => handleToggleActivo(config)} class:btn-active={config.activo} class:btn-inactive={!config.activo}>
                                {config.activo ? 'Desactivar' : 'Activar'}
                            </button>
                            <!-- TODO: Add Edit/Delete functionality -->
                        </td>
                    </tr>
                {/each}
            </tbody>
        </table>
    {/if}
</div>

<style>
    /* Using styles from previous pages for consistency */
    h1 { margin-bottom: 1.5rem; }
    .card { background-color: #fff; padding: 1.5rem; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); margin-bottom: 2rem; }
    h2 { margin-top: 0; margin-bottom: 1rem; }
    .form-group { margin-bottom: 1rem; }
    .form-group-inline { display: flex; align-items: center; gap: 0.5rem; margin-bottom: 1rem; }
    label { display: block; margin-bottom: 0.5rem; font-weight: 500; }
    input, select { width: 100%; padding: 0.75rem; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; }
    .form-group-inline input { width: auto; }
    .btn-primary { background-color: var(--primary-color); color: white; padding: 0.75rem 1.5rem; border: none; border-radius: 4px; cursor: pointer; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 0.75rem; border-bottom: 1px solid #ddd; }
    th { background-color: #f9f9f9; }
    .error { color: var(--error-color); }
    .btn-active { background-color: #ffc107; color: black; }
    .btn-inactive { background-color: #28a745; color: white; }
    button { padding: 0.5rem 1rem; border: none; border-radius: 4px; cursor: pointer; }
</style>
