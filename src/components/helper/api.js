import CS571 from '@cs571/mobile-client';

export async function request(path, { method = 'GET', body, token } = {}) {
    const response = await fetch('https://cs571api.cs.wisc.edu/rest/s26/hw9/' + path, {
        method,
        headers: {
            'X-CS571-ID': CS571.getBadgerId(),
            ...(body ? { 'Content-Type': 'application/json' } : {}),
            ...(token ? { Authorization: 'Bearer ' + token } : {})
        },
        ...(body ? { body: JSON.stringify(body) } : {})
    });
    const data = await response.json();
    if (!response.ok) {
        const error = new Error(data.msg || 'The request failed. Please try again.');
        error.status = response.status;
        throw error;
    }
    return data;
}
