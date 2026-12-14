import prisma from "../../../lib/prisma";
import { validateFields, hasCorruptedBody } from "../../../utils/routesUtils";
import { timeToMinutes } from "../../../utils/dateUtils";

function formatReservation(reservation) {
    return {
        id: reservation.id,
        company_id: reservation.companyId,
        room_id: reservation.roomId,
        reservation_date: reservation.reservationDate,
        start_time: reservation.startTime,
        end_time: reservation.endTime,
        status: reservation.status,
        notes: reservation.notes,
        created_at: reservation.createdAt,
        modified: reservation.modified,
        responsible_name: reservation.responsibleName,
        contact_phone: reservation.contactPhone,
        people_count: reservation.peopleCount,
        coffee_break: reservation.coffeeBreak,
    };
}

class HttpError extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}

// GET /api/reservations
export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);

        const reservationDate = searchParams.get("reservation_date");
        const startTime = searchParams.get("start_time");
        const endTime = searchParams.get("end_time");

        const where = {};

        if (reservationDate) {
            const date = new Date(`${reservationDate}T00:00:00.000Z`);

            if (Number.isNaN(date.getTime())) {
                return Response.json(
                    { message: "Data da reserva inválida." },
                    { status: 400 },
                );
            }

            const nextDay = new Date(date);
            nextDay.setUTCDate(nextDay.getUTCDate() + 1);

            where.reservationDate = {
                gte: date,
                lt: nextDay,
            };
        }

        if (startTime) {
            where.startTime = { gte: startTime };
        }

        if (endTime) {
            where.endTime = { lte: endTime };
        }

        const reservations = await prisma.reservation.findMany({
            where,
        });

        return Response.json(reservations.map(formatReservation), {
            status: 200,
        });
    } catch (erro) {
        console.error(erro);

        return Response.json(
            {
                message: `Erro ao buscar reservas: ${erro}.`,
            },
            { status: 500 },
        );
    }
}

// POST /api/reservations
export async function POST(request) {
    try {
        const body = await request.json();

        const requiredFields = {
            company_id: body.company_id,
            room_id: body.room_id,
            reservation_date: body.reservation_date,
            start_time: body.start_time,
            end_time: body.end_time,
            responsible_name: body.responsible_name,
        };

        const missingFields = validateFields(requiredFields);

        if (missingFields.length) {
            return Response.json(
                {
                    message: `Dados obrigatórios não informados.\n${missingFields.join(", ")}`,
                },
                { status: 400 },
            );
        }

        const corruptedField = hasCorruptedBody(body);

        if (corruptedField) {
            return Response.json(
                {
                    message: `Problema de codificação no campo '${corruptedField}'. Envie os dados em UTF-8.`,
                },
                { status: 400 },
            );
        }

        const reservationDate = new Date(body.reservation_date);

        if (Number.isNaN(reservationDate.getTime())) {
            return Response.json(
                { message: "Data da reserva inválida." },
                { status: 400 },
            );
        }

        const startTotalMinutes = timeToMinutes(body.start_time);
        const endTotalMinutes = timeToMinutes(body.end_time);

        const minutesUsage = endTotalMinutes - startTotalMinutes;

        if (minutesUsage <= 0) {
            return Response.json(
                {
                    message:
                        "O horário final precisa ser maior que o horário inicial.",
                },
                { status: 400 },
            );
        }

        const reservation = await prisma.$transaction(async (tx) => {
            // Valida sala
            const room = await tx.room.findUnique({
                where: { id: body.room_id },
                select: {
                    id: true,
                    seats: true,
                },
            });

            if (!room) {
                throw new HttpError("Sala informada não foi localizada.", 404);
            }

            // Valida empresa
            const company = await tx.company.findUnique({
                where: { id: body.company_id },
            });

            if (!company) {
                throw new HttpError(
                    "Empresa informada não foi localizada.",
                    404,
                );
            }

            if (!company.active) {
                throw new HttpError("Empresa inativa.", 403);
            }

            // Verifica saldo
            if (company.minutesBalance < minutesUsage) {
                throw new HttpError("Saldo de tempo insuficiente.", 400);
            }

            // Verifica conflito de horário
            const conflict = await tx.reservation.findFirst({
                where: {
                    roomId: body.room_id,
                    reservationDate,
                    startTime: { lt: body.end_time },
                    endTime: { gt: body.start_time },
                    status: {
                        notIn: ["rejected", "cancelled"],
                    },
                },
            });

            if (conflict) {
                throw new HttpError("Sala já reservada neste horário.", 409);
            }

            // Debita o saldo de forma condicional
            const balanceUpdate = await tx.company.updateMany({
                where: {
                    id: body.company_id,
                    active: true,
                    minutesBalance: {
                        gte: minutesUsage,
                    },
                },
                data: {
                    minutesBalance: {
                        decrement: minutesUsage,
                    },
                },
            });

            if (balanceUpdate.count === 0) {
                throw new HttpError(
                    "Saldo de tempo insuficiente ou empresa inativa.",
                    400,
                );
            }

            // Cria reserva
            return await tx.reservation.create({
                data: {
                    companyId: body.company_id,
                    roomId: body.room_id,
                    reservationDate,
                    startTime: body.start_time,
                    endTime: body.end_time,
                    notes: body.notes ?? null,
                    responsibleName: body.responsible_name,
                    contactPhone: body.contact_phone ?? company.phone,
                    peopleCount: body.people_count ?? null,
                    coffeeBreak: body.coffee_break ?? false,
                    modified: new Date(),
                },
            });
        });

        return Response.json(
            {
                message: "Reserva criada com sucesso.",
                reservation: formatReservation(reservation),
            },
            { status: 201 },
        );
    } catch (erro) {
        console.error(erro);

        if (erro instanceof HttpError) {
            return Response.json(
                { message: erro.message },
                { status: erro.status },
            );
        }

        return Response.json(
            {
                message: `Erro ao registrar reserva: ${erro.message}`,
            },
            { status: 500 },
        );
    }
}
