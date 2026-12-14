import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

// Salas do PostgreSQL
const rooms = [
    {
        oldId: 2,
        name: "JEQUITIBÁ",
        seats: 12,
        url: "/images/sala-2-jequitiba.png",
    },
    {
        oldId: 3,
        name: "ARAUCÁRIA",
        seats: 8,
        url: "/images/sala-3-araucaria.png",
    },
    {
        oldId: 4,
        name: "PAU-BRASIL",
        seats: 8,
        url: "/images/sala-4-pau-brasil.png",
    },
    {
        oldId: 5,
        name: "ÁREA DA COPA",
        seats: 4,
        url: "/images/sala-5-area-da-copa.png",
    },
    {
        oldId: 1,
        name: "MANACÁ",
        seats: 12,
        url: "/images/sala-1-manaca.png",
    },
];

// Comodidades do PostgreSQL
const amenities = [
    { oldId: 1, name: "Televisão" },
    { oldId: 2, name: "Ar-condicionado" },
    { oldId: 3, name: "Wi-Fi" },
    { oldId: 4, name: "Tomada 220V" },
    { oldId: 5, name: "Cafeteira Dolce Gusto" },
    { oldId: 6, name: "Frigobar" },
    { oldId: 7, name: "Purificador de Água" },
    { oldId: 8, name: "Descartáveis" },
    { oldId: 9, name: "Copos de vidro" },
    { oldId: 10, name: "Xícaras" },
    { oldId: 11, name: "Jarra" },
    { oldId: 12, name: "Bandeja" },
    { oldId: 14, name: "Varanda" },
    { oldId: 13, name: "Banheiro" },
];

// Relacionamentos originais do PostgreSQL.
// Cada par representa [room_id, amenity_id].

const roomAmenityPairs = [
    [1, 1],
    [1, 2],
    [1, 3],
    [1, 4],

    [2, 1],
    [2, 2],
    [2, 3],
    [2, 4],

    [3, 1],
    [3, 2],
    [3, 3],
    [3, 4],

    [2, 14],
    [3, 14],

    [5, 13],
    [5, 2],
    [5, 3],
    [5, 4],
    [5, 5],
    [5, 6],
    [5, 7],
    [5, 8],
    [5, 9],
    [5, 10],
    [5, 11],
    [5, 12],

    [4, 1],
    [4, 2],
    [4, 3],
    [4, 4],
];

async function main() {
    // Empresa de demonstração com ObjectId fixo.
    const companyId = "000000000000000000000001";

    let company = await prisma.company.findUnique({
        where: { id: companyId },
    });

    if (!company) {
        company = await prisma.company.create({
            data: {
                id: companyId,
                name: "Empresa Demonstração",
                minutesBalance: 120,
                active: true,
                email: "empresa@teste.com",
                phone: null,
            },
        });
    }

    console.log("Empresa verificada.");

    // Cria o usuário caso ainda não exista.
    const userEmail = "usuario@teste.com";
    const entraOid = "00000000-0000-0000-0000-000000000001";

    let user = await prisma.user.findFirst({
        where: {
            companyId: company.id,
            email: userEmail,
        },
    });

    if (!user) {
        user = await prisma.user.create({
            data: {
                companyId: company.id,
                name: "Usuário Demonstração",
                email: userEmail,
                entraOid,
                status: "active",
                role: "user",
            },
        });
    }

    console.log("Usuário verificado.");

    // Verifica as salas e cria somente as que faltam.
    const roomIds = new Map();

    for (const room of rooms) {
        let existingRoom = await prisma.room.findFirst({
            where: { name: room.name },
        });

        if (!existingRoom) {
            existingRoom = await prisma.room.create({
                data: {
                    name: room.name,
                    seats: room.seats,
                    url: room.url,
                },
            });
        } else {
            existingRoom = await prisma.room.update({
                where: { id: existingRoom.id },
                data: {
                    url: room.url,
                },
            });
        }

        roomIds.set(room.oldId, existingRoom.id);
    }

    console.log("Salas verificadas.");

    // Verifica as comodidades e cria somente as que faltam.
    const amenityIds = new Map();

    for (const amenity of amenities) {
        let existingAmenity = await prisma.amenity.findFirst({
            where: { name: amenity.name },
        });

        if (!existingAmenity) {
            existingAmenity = await prisma.amenity.create({
                data: {
                    name: amenity.name,
                },
            });
        }

        amenityIds.set(amenity.oldId, existingAmenity.id);
    }

    console.log("Comodidades verificadas.");

    // Cria somente os relacionamentos que ainda não existem.
    for (const [oldRoomId, oldAmenityId] of roomAmenityPairs) {
        const roomId = roomIds.get(oldRoomId);
        const amenityId = amenityIds.get(oldAmenityId);

        if (!roomId || !amenityId) {
            throw new Error(
                `Relacionamento inválido: sala ${oldRoomId}, comodidade ${oldAmenityId}`,
            );
        }

        const existingRelation = await prisma.roomAmenity.findFirst({
            where: {
                roomId,
                amenityId,
            },
        });

        if (!existingRelation) {
            await prisma.roomAmenity.create({
                data: {
                    roomId,
                    amenityId,
                },
            });
        }
    }

    console.log("Relacionamentos verificados.");

    // Resultado final.
    const finalCounts = {
        companies: await prisma.company.count(),
        users: await prisma.user.count(),
        rooms: await prisma.room.count(),
        amenities: await prisma.amenity.count(),
        room_amenities: await prisma.roomAmenity.count(),
    };

    console.log("\nSeed concluída!");
    console.table(finalCounts);
}

// Executa a seed e encerra a conexão.
main()
    .catch((error) => {
        console.error("Erro na seed:", error);
        process.exitCode = 1;
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
