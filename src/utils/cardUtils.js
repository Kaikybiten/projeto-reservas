import { TIMES } from "./constants";

export function expandCard(cardRef, setMaxHeight) {

    if (cardRef.current) {
        setMaxHeight(
            `${cardRef.current.scrollHeight}px`
        );
    }
}

export function hasConflict(reservationsOfDay, start, end) {

    return reservationsOfDay.some(reservation => {

        const reservationStart = reservation.start_time.slice(0, 5);
        const reservationEnd = reservation.end_time.slice(0, 5);

        return (
            reservationStart < end && reservationEnd > start
        );
    });
}

export function hasAvailableTime(
    reservationsOfDay,
    startTime = null,
    endTime = null,
    selectedDate
) {

    if (startTime && endTime) {

        if (endTime <= startTime) return false;

        return !hasConflict(
            reservationsOfDay,
            startTime,
            endTime
        );
    }

    if (!endTime && startTime) {

        if (startTime >= TIMES[TIMES.length - 1]) return false

        return TIMES.some(time => {

            if (time <= startTime) return false;

            return !hasConflict(
                reservationsOfDay,
                startTime,
                time
            );
        });
    }

    if (!startTime && endTime) {

        const now = new Date();

        const currentTime = `${String(now.getHours() + 1).padStart(2, "0")}:00`;

        now.setHours(0, 0, 0, 0)

        if (now.getTime() === selectedDate.getTime() && endTime <= currentTime) return false;

        return TIMES.some(time => {

            if (time >= endTime) return false;

            return !hasConflict(
                reservationsOfDay,
                time,
                endTime
            );
        });
    }

    return false;
}

export function selectedDateString(selectedDate) {

    if (selectedDate) {
        return `${selectedDate.getFullYear()}-${String(
            selectedDate.getMonth() + 1
        ).padStart(2, "0")}-${String(
            selectedDate.getDate()
        ).padStart(2, "0")}`
    }
}