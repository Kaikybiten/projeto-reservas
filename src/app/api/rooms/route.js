import prisma from "../../../lib/prisma";

// GET /api/rooms
export async function GET() {
    try {
        const rooms = await prisma.room.findMany({
            include: {
                amenities: {
                    include: {
                        amenity: {
                            select: {
                                name: true,
                            },
                        },
                    },
                },
            },
        });

        const formattedRooms = rooms.map((room) => ({
            id: room.id,
            name: room.name,
            seats: room.seats,
            url: room.url,
            amenities: room.amenities.map(
                (roomAmenity) => roomAmenity.amenity.name,
            ),
        }));

        return Response.json(formattedRooms, { status: 200 });
    } catch (erro) {
        console.error(erro);

        return Response.json(
            { message: `Erro ao buscar salas: ${erro.message}` },
            { status: 500 },
        );
    }
}
