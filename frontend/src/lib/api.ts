import { PUBLIC_BACKEND_URL } from '$env/static/public';

async function send({ method, path, data, token }) {
    const opts = { method, headers: {} };

    if (data) {
        opts.headers['Content-Type'] = 'application/json';
        opts.body = JSON.stringify(data);
    }

    if (token) {
        opts.headers['Authorization'] = `Bearer ${token}`;
    }

    const res = await fetch(`${PUBLIC_BACKEND_URL}/api/${path}`, opts);
    if (res.ok) {
        const text = await res.text();
        try {
            return JSON.parse(text);
        } catch (err) {
            // If res.ok is true but parsing fails, it means the server sent non-JSON.
            // This is an unexpected response format.
            throw new Error(`Server returned non-JSON response (status ${res.status}): ${text}`);
        }
    } else {
        const error = await res.json();
        throw new Error(error.error.message);
    }
}

export function get(path, token) {
    return send({ method: 'GET', path, token });
}

export function del(path, token) {
    return send({ method: 'DELETE', path, token });
}

export function post(path, data, token) {
    return send({ method: 'POST', path, data, token });
}

export function put(path, data, token) {
    return send({ method: 'PUT', path, data, token });
}
