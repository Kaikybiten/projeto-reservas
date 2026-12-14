export async function getRooms() {
    const response = await fetch("/api/rooms");

    if (!response.ok) {
        throw new Error("Erro ao buscar salas.");
    }

    return await response.json();
}

export function getImage(room) {
    return room.url;
}
