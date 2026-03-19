export async function dataverseFetch(
    token: string,
    path: string,
    options: RequestInit = {}
) {
    const response = await fetch (
        `https://org55148b20.crm11.dynamics.com/api/data/v9.2/${path}`,
        {
            ...options,
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: "application/json",
                "Content-Type": "application/json",
                Prefer: 'odata.include-annotations="*"',
                ...options.headers,
            }
        }
    );

    if (!response.ok) {
        const error = await response.text();
        throw new Error(error);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}