<script lang="ts">
    import { goto } from "$app/navigation";
	import { session } from "$lib/stores";

    let { children } = $props();

    // Protect route, only allow PRODUCTOR
    if ($session.user?.role !== 'PRODUCTOR') {
        goto('/');
    }
</script>

<div class="productor-layout">
    <aside class="sidebar">
        <nav>
            <a href="/productor">Mis Lotes</a>
            <a href="/productor/registrar-envase">Registrar Envase</a>
            <a href="/productor/descuentos">Mis Descuentos</a>
        </nav>
    </aside>
    <main class="content">
        {@render children?.()}
    </main>
</div>

<style>
    .productor-layout {
        display: flex;
    }

    .sidebar {
        width: 240px;
        background-color: #f4f4f4;
        padding: 1rem;
        height: 100vh;
        border-right: 1px solid #ddd;
    }

    .sidebar nav {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
    }

    .sidebar nav a {
        text-decoration: none;
        color: #333;
        padding: 0.75rem 1rem;
        border-radius: 5px;
        transition: background-color 0.2s;
    }

    .sidebar nav a:hover {
        background-color: #e0e0e0;
    }

    .content {
        flex-grow: 1;
        padding: 2rem;
    }
</style>