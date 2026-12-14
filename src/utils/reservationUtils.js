export function isReservationActive(status) {
    return status !== "cancelled" && status !== "rejected";
}
