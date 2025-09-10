<script lang="ts">
    import { onMount } from "svelte";
    import { session } from "$lib/stores";
    import { get, post } from "$lib/api";

    let productos = [];
    let isLoading = true;
    let error = null;

    let newProducto = {
        nombre: '',
        descripcion: ''
    };

    async function fetchProductos() {
        try {
            isLoading = true;
            const token = $session.jwt;
            productos = await get('admin/productos', token);
        } catch (e) {
            error = e.message;
        } finally {
            isLoading = false;
        }
    }

    async function handleCreateProducto() {
        try {
            const token = $session.jwt;
            await post('admin/productos', newProducto, token);
            newProducto = { nombre: '', descripcion: '' }; // Reset form
            await fetchProductos(); // Refresh list
        } catch (e) {
            alert(e.message);
        }
    }

    onMount(() => {
        fetchProductos();
    });
</script>

<svelte:head>
    <title>Gestión de Tipos de Envase</title>
</svelte:head>

<h1>Gestión de Tipos de Envase (Productos)</h1>

<div class="card">
    <h2>Crear Nuevo Tipo de Envase</h2>
    <form on:submit|preventDefault={handleCreateProducto}>
        <div class="form-group">
            <label for="nombre">Nombre</label>
            <input id="nombre" type="text" bind:value={newProducto.nombre} required>
        </div>
        <div class="form-group">
            <label for="descripcion">Descripción</label>
            <input id="descripcion" type="text" bind:value={newProducto.descripcion}>
        </div>
        <button type="submit" class="btn-primary">Crear Envase</button>
    </form>
</div>

<div class="card">
    <h2>Lista de Tipos de Envase</h2>
    {#if isLoading}
        <p>Cargando...</p>
    {:else if error}
        <p class="error">Error: {error}</p>
    {:else}
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Descripción</th>
                </tr>
            </thead>
            <tbody>
                {#each productos as producto (producto.id)}
                    <tr>
                        <td>{producto.id}</td>
                        <td>{producto.nombre}</td>
                        <td>{producto.descripcion}</td>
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
        margin-bottom: 2rem;
    }
    h2 {
        margin-top: 0;
        margin-bottom: 1rem;
    }
    .form-group {
        margin-bottom: 1rem;
    }
    label {
        display: block;
        margin-bottom: 0.5rem;
    }
    input {
        width: 100%;
        padding: 0.75rem;
        border: 1px solid #ccc;
        border-radius: 4px;
        box-sizing: border-box;
    }
    .btn-primary {
        background-color: var(--primary-color);
        color: white;
        padding: 0.75rem 1.5rem;
        border: none;
        border-radius: 4px;
        cursor: pointer;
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
    .error {
        color: var(--error-color);
    }
</style>