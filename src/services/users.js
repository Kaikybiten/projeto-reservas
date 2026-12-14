export async function getUser(email, entra_oid, company_id) {
    const params = new URLSearchParams({
        email,
        entra_oid,
        company_id,
    });

    const response = await fetch(`/api/users?${params}`);

    if (!response.ok) {
        throw new Error("Erro ao buscar dados do usuario.");
    }

    return await response.json();
}
