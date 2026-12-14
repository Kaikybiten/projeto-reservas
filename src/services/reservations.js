const baseURL = "/api/reservations";

export async function getReservations({
    reservation_date,
    start_time,
    end_time,
} = {}) {
    const params = new URLSearchParams();

    if (reservation_date) params.append("reservation_date", reservation_date);

    if (start_time) params.append("start_time", start_time);

    if (end_time) params.append("end_time", end_time);

    const URL = params.size > 0 ? `${baseURL}?${params.toString()}` : baseURL;

    const response = await fetch(URL);

    if (!response.ok) {
        throw new Error("Erro ao buscar reservas.");
    }

    return await response.json();
}

export async function postReservation({
    company_id,
    room_id,
    reservation_date,
    start_time,
    end_time,
    responsible_name,
    contact_phone,
    people_count,
    coffee_break,
    notes,
}) {
    const body = {
        company_id,
        room_id,
        reservation_date,
        start_time,
        end_time,
        responsible_name,
        contact_phone,
        people_count,
        coffee_break,
        notes,
    };

    const requiredFields = [
        "company_id",
        "room_id",
        "reservation_date",
        "start_time",
        "end_time",
        "responsible_name",
    ];

    const missingFields = requiredFields.filter((field) => !body[field]);

    if (missingFields.length) {
        throw new Error(
            `Os valores: ${missingFields.join(", ")} estão ausentes.`,
        );
    }

    if (end_time <= start_time) {
        throw new Error(
            "O horário de início precisa ser anterior ao horário de fim.",
        );
    }

    const response = await fetch(baseURL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
    });

    if (!response.ok) {
        const error = await response.json();
        throw new Error(
            error.message || "Não foi possível realizar a reserva.",
        );
    }

    return response.json();
}
