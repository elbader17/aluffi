<script lang="ts">
    import { onMount } from "svelte";
    import { session } from "$lib/stores";
    import { post, get } from "$lib/api";

    let users = [];
    let isLoading = true;
    let error = null;

    let newUser = {
        name: '',
        email: '',
        password: '',
        role: 'PRODUCTOR' // Default role
    };

    async function fetchUsers() {
        try {
            isLoading = true;
            const token = $session.jwt;
            users = await get('admin/usuarios', token);
        } catch (e) {
            error = e.message;
        } finally {
            isLoading = false;
        }
    }

    async function handleCreateUser() {
        try {
            const token = $session.jwt;
            await post('admin/usuarios', newUser, token);
            newUser = { name: '', email: '', password: '', role: 'PRODUCTOR' }; // Reset form
            await fetchUsers(); // Refresh user list
        } catch (e) {
            alert(e.message);
        }
    }

    onMount(() => {
        fetchUsers();
    });
</script>

<svelte:head>
    <title>Gestión de Usuarios</title>
</svelte:head>

<h1>Gestión de Usuarios</h1>

<div class="card">
    <h2>Crear Nuevo Usuario</h2>
    <form on:submit|preventDefault={handleCreateUser}>
        <div class="form-group">
            <label for="name">Nombre</label>
            <input id="name" type="text" bind:value={newUser.name} required>
        </div>
        <div class="form-group">
            <label for="email">Email</label>
            <input id="email" type="email" bind:value={newUser.email} required>
        </div>
        <div class="form-group">
            <label for="password">Contraseña</label>
            <input id="password" type="password" bind:value={newUser.password} required>
        </div>
        <div class="form-group">
            <label for="role">Rol</label>
            <select id="role" bind:value={newUser.role}>
                <option value="PRODUCTOR">Productor</option>
                <option value="OPERADOR">Operador</option>
                <option value="ADMIN">Admin</option>
            </select>
        </div>
        <button type="submit" class="btn-primary">Crear Usuario</button>
    </form>
</div>

<div class="card">
    <h2>Lista de Usuarios</h2>
    {#if isLoading}
        <p>Cargando usuarios...</p>
    {:else if error}
        <p class="error">Error: {error}</p>
    {:else}
        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Nombre</th>
                    <th>Email</th>
                    <th>Rol</th>
                    <th>Fecha de Creación</th>
                </tr>
            </thead>
            <tbody>
                {#each users as user (user.id)}
                    <tr>
                        <td>{user.id}</td>
                        <td>{user.name}</td>
                        <td>{user.email}</td>
                        <td>{user.role}</td>
                        <td>{new Date(user.createdAt).toLocaleDateString()}</td>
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
        border-bottom: 1px solid #eee;
        padding-bottom: 0.5rem;
    }
    .form-group {
        margin-bottom: 1rem;
    }
    label {
        display: block;
        margin-bottom: 0.5rem;
        font-weight: 500;
    }
    input, select {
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
        font-size: 1rem;
    }
    .btn-primary:hover {
        opacity: 0.9;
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