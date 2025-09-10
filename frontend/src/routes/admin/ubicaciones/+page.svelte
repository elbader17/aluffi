<script lang="ts">
    import { onMount } from "svelte";
    import { session } from "$lib/stores";
    import { get, put } from "$lib/api";

    let ubicaciones = [];
    let isLoading = true;
    let error = null;

    async function fetchUbicaciones() {
        try {
            isLoading = true;
            const token = $session.jwt;
            ubicaciones = await get('admin/puntos-de-venta/pendientes', token);
        } catch (e) {
            error = e.message;
        } finally {
            isLoading = false;
        }
    }

    async function handleApprove(id) {
        try {
            const token = $session.jwt;
            await put(`admin/puntos-de-venta/${id}/aprobar`, {}, token);
            await fetchUbicaciones(); // Refresh the list
        } catch (e) {
            alert(e.message);
        }
    }

    onMount(() => {
        fetchUbicaciones();
    });
</script>

<svelte:head>
    <title>Aprobación de Ubicaciones</title>
</svelte:head>

<h1>Aprobación de Ubicaciones</h1>

<div class="card">
    <h2>Ubicaciones Pendientes de Aprobación</h2>
    {#if isLoading}
        <p>Cargando ubicaciones...</p>
    {:else if error}
        <p class="error">Error: {error}</p>
    {:else if ubicaciones.length === 0}
        <p>No hay ubicaciones pendientes de aprobación.</p>
    {:else}
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Dirección</th>
                    <th>Creado por</th>
                    <th>Acción</th>
                </tr>
            </thead>
            <tbody>
                {#each ubicaciones as ubicacion (ubicacion.id)}
                    <tr>
                        <td>{ubicacion.id}</td>
                        <td>{ubicacion.nombre}</td>
                        <td>{ubicacion.direccion}</td>
                        <td>{ubicacion.creadoPor?.name || 'N/A'} ({ubicacion.creadoPor?.email || 'N/A'})</td>
                        <td>
                            <button class="btn-primary" on:click={() => handleApprove(ubicacion.id)}>
                                Aprobar
                            </button>
                        </td>
                    </tr>
                {/each}
            </tbody>
        </table>
    {/if}
</div>

<style>
    h1 {
        margin-bottom: 1.5rem;
    }
    .card {
        background-color: #fff;
        padding: 1.5rem;
        border-radius: 8px;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    h2 {
        margin-top: 0;
        margin-bottom: 1rem;
    }
    table {
        width: 100%;
        border-collapse: collapse;
    }
    th, td {
        text-align: left;
        padding: 0.75rem;
        border-bottom: 1px solid #ddd;
    }
    th {
        background-color: #f9f9f9;
    }
    .btn-primary {
        background-color: #28a745; /* Green for approval */
        color: white;
        padding: 0.5rem 1rem;
        border: none;
        border-radius: 4px;
        cursor: pointer;
    }
    .btn-primary:hover {
        opacity: 0.9;
    }
    .error {
        color: var(--error-color);
    }
</style>
