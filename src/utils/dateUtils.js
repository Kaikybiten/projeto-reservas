export function formatedDate(date) {
    if (!date) return;

    if (!(date instanceof Date)) {
        return;
    }

    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

export function timeToMinutes(time) {
    const [hour, minute] = time.split(":").map(Number);

    return hour * 60 + minute;
}
