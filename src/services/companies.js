export async function getCompanies(id) {
    const response = await fetch(`/api/companies/${id}`);

    if (!response.ok) {
        throw new Error("Erro ao buscar empresa.");
    }

    return await response.json();
}
