import prisma from "../../../../lib/prisma";

import { hasCorruptedBody } from "../../../../utils/routesUtils";
import { timeToMinutes } from "../../../../utils/dateUtils";
import { isReservationActive } from "../../../../utils/reservationUtils";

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

// GET /api/reservations/:id
export async function GET(request, { params }) {
    const { id } = await params;

    try {
        const reservation = await prisma.reservation.findUnique({
            where: { id },
        });

        if (!reservation) {
            return Response.json(
                {
                    message: "A reserva solicitada não foi localizada.",
                },
                { status: 404 },
            );
        }

        return Response.json(formatReservation(reservation), {
            status: 200,
        });
    } catch (erro) {
        console.error(erro);

        return Response.json(
            {
                message: `Erro ao buscar reserva: ${erro}.`,
            },
            { status: 500 },
        );
    }
}

// PUT /api/reservations/:id
export async function PUT(request, { params }) {
    const { id } = await params;

    try {
        const body = await request.json();

        const corruptedField = hasCorruptedBody(body);

        if (corruptedField) {
            return Response.json(
                {
                    message: `Problema de codificação no campo '${corruptedField}'. Envie os dados em UTF-8.`,
                },
                { status: 400 },
            );
        }

        const updatedReservation = await prisma.$transaction(async (tx) => {
            // Busca a reserva atual
            const oldReservation = await tx.reservation.findUnique({
                where: { id },
            });

            if (!oldReservation) {
                throw new HttpError(
                    "Não foi possível localizar a reserva solicitada.",
                    404,
                );
            }

            // Monta os valores finais
            const companyId = body.company_id ?? oldReservation.companyId;
            const roomId = body.room_id ?? oldReservation.roomId;

            const reservationDate = body.reservation_date
                ? new Date(body.reservation_date)
                : oldReservation.reservationDate;

            const startTime = body.start_time ?? oldReservation.startTime;
            const endTime = body.end_time ?? oldReservation.endTime;
            const notes = body.notes ?? oldReservation.notes;
            const status = body.status ?? oldReservation.status;

            const responsibleName =
                body.responsible_name ?? oldReservation.responsibleName;

            const contactPhone =
                body.contact_phone ?? oldReservation.contactPhone;

            const peopleCount = body.people_count ?? oldReservation.peopleCount;

            const coffeeBreak = body.coffee_break ?? oldReservation.coffeeBreak;

            if (Number.isNaN(reservationDate.getTime())) {
                throw new HttpError("Data da reserva inválida.", 400);
            }

            // Valida a sala
            const room = await tx.room.findUnique({
                where: { id: roomId },
                select: { id: true, seats: true },
            });

            if (!room) {
                throw new HttpError("Sala informada não foi localizada.", 404);
            }

            // Valida quantidade de pessoas
            if (peopleCount != null && Number(peopleCount) > room.seats) {
                throw new HttpError(
                    `A sala comporta no máximo ${room.seats} pessoas.`,
                    400,
                );
            }

            // Calcula o novo tempo
            const startTotalMinutes = timeToMinutes(startTime);
            const endTotalMinutes = timeToMinutes(endTime);

            const newMinutesUsage = endTotalMinutes - startTotalMinutes;

            if (newMinutesUsage <= 0) {
                throw new HttpError(
                    "O horário final precisa ser maior que o horário inicial.",
                    400,
                );
            }

            // Calcula o tempo antigo
            const oldMinutesUsage =
                timeToMinutes(oldReservation.endTime) -
                timeToMinutes(oldReservation.startTime);

            // Identifica status
            const wasActive = isReservationActive(oldReservation.status);
            const willBeActive = isReservationActive(status);

            // Verifica conflito de horário
            if (willBeActive) {
                const conflict = await tx.reservation.findFirst({
                    where: {
                        roomId,
                        reservationDate,
                        id: { not: id },
                        startTime: { lt: endTime },
                        endTime: { gt: startTime },
                        status: {
                            notIn: ["cancelled", "rejected"],
                        },
                    },
                });

                if (conflict) {
                    throw new HttpError(
                        "Já existe uma reserva para esta sala nesse horário.",
                        409,
                    );
                }
            }

            const oldCompanyId = oldReservation.companyId;

            // Mesma empresa
            if (companyId === oldCompanyId) {
                const company = await tx.company.findUnique({
                    where: { id: companyId },
                });

                if (!company) {
                    throw new HttpError(
                        "Empresa informada não foi localizada.",
                        404,
                    );
                }

                if (willBeActive && !company.active) {
                    throw new HttpError("Empresa inativa.", 403);
                }

                let balanceChange = 0;

                // Ativa -> ativa
                if (wasActive && willBeActive) {
                    const minutesDifference = newMinutesUsage - oldMinutesUsage;

                    if (minutesDifference > 0) {
                        if (company.minutesBalance < minutesDifference) {
                            throw new HttpError(
                                "Saldo de tempo insuficiente.",
                                400,
                            );
                        }

                        balanceChange = -minutesDifference;
                    }

                    if (minutesDifference < 0) {
                        balanceChange = Math.abs(minutesDifference);
                    }
                }

                // Ativa -> cancelled/rejected
                if (wasActive && !willBeActive) {
                    balanceChange = oldMinutesUsage;
                }

                // Cancelled/rejected -> ativa
                if (!wasActive && willBeActive) {
                    if (company.minutesBalance < newMinutesUsage) {
                        throw new HttpError(
                            "Saldo de tempo insuficiente.",
                            400,
                        );
                    }

                    balanceChange = -newMinutesUsage;
                }

                if (balanceChange !== 0) {
                    await tx.company.update({
                        where: { id: companyId },
                        data: {
                            minutesBalance: {
                                increment: balanceChange,
                            },
                        },
                    });
                }
            } else {
                // Empresa foi alterada
                const oldCompany = await tx.company.findUnique({
                    where: { id: oldCompanyId },
                });

                const newCompany = await tx.company.findUnique({
                    where: { id: companyId },
                });

                if (!newCompany) {
                    throw new HttpError(
                        "Nova empresa informada não foi localizada.",
                        404,
                    );
                }

                if (willBeActive && !newCompany.active) {
                    throw new HttpError("Nova empresa está inativa.", 403);
                }

                if (
                    willBeActive &&
                    newCompany.minutesBalance < newMinutesUsage
                ) {
                    throw new HttpError(
                        "Saldo de tempo insuficiente para a nova empresa.",
                        400,
                    );
                }

                // Devolve os minutos para a empresa antiga
                if (wasActive && oldCompany) {
                    await tx.company.update({
                        where: { id: oldCompanyId },
                        data: {
                            minutesBalance: {
                                increment: oldMinutesUsage,
                            },
                        },
                    });
                }

                // Debita os minutos da nova empresa
                if (willBeActive) {
                    await tx.company.update({
                        where: { id: companyId },
                        data: {
                            minutesBalance: {
                                decrement: newMinutesUsage,
                            },
                        },
                    });
                }
            }

            // Atualiza a reserva
            return await tx.reservation.update({
                where: { id },
                data: {
                    companyId,
                    roomId,
                    reservationDate,
                    startTime,
                    endTime,
                    notes,
                    status,
                    responsibleName,
                    contactPhone,
                    peopleCount,
                    coffeeBreak,
                    modified: new Date(),
                },
            });
        });

        return Response.json(
            {
                message: "Reserva atualizada com sucesso.",
                reservation: formatReservation(updatedReservation),
            },
            { status: 200 },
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
                message: "Erro ao editar reserva solicitada.",
            },
            { status: 500 },
        );
    }
}
