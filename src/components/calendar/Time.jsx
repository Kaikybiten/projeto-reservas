import { TIMES } from "../../utils/constants";

function Time({
    title,
    selectedTime,
    setSelectedTime,
    comparator,
    type,
    selectedDate,
}) {
    const now = new Date();

    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(
        now.getMinutes(),
    ).padStart(2, "0")}`;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const selected = new Date(selectedDate);
    selected.setHours(0, 0, 0, 0);

    const isToday = selected.getTime() === today.getTime();

    return (
        <section className="rounded-2xl bg-[#F7F8F4] p-4 shadow-sm">
            <h3 className="text-sm font-semibold text-[#3F493C] mb-3">
                {title}
            </h3>

            <div className="grid grid-cols-4 gap-2">
                {TIMES.map((time) => {
                    const isDisabled =
                        (isToday && time <= currentTime) ||
                        (comparator &&
                            (type === "start"
                                ? time >= comparator
                                : time <= comparator));

                    return (
                        <button
                            key={time}
                            disabled={isDisabled}
                            onClick={() => {
                                if (selectedTime === time) {
                                    setSelectedTime(null);
                                } else {
                                    setSelectedTime(time);
                                }
                            }}
                            className={`
                                py-2
                                rounded-xl
                                text-sm
                                transition-all duration-150

                                ${
                                    isDisabled
                                        ? "bg-gray-100 text-gray-300 cursor-default"
                                        : `
                                        cursor-pointer
                                        ${
                                            selectedTime === time
                                                ? "bg-[#89967D] text-white shadow-sm"
                                                : `
                                                bg-white
                                                text-[#3F493C]
                                                hover:bg-[#A8B19D]
                                                hover:text-white
                                                active:bg-[#929E86]
                                            `
                                        }
                                    `
                                }
                            `}
                        >
                            {time}
                        </button>
                    );
                })}
            </div>
        </section>
    );
}

function TimeSelector({ setEndTime, setStartTime, reservationDateTime }) {
    return (
        <div
            className="
            grid grid-cols-2
            gap-4
            mt-6
            w-full max-w-3xl
            mx-auto
        "
        >
            <Time
                title="Horário inicial"
                type="start"
                selectedTime={reservationDateTime.startTime}
                setSelectedTime={setStartTime}
                comparator={reservationDateTime.endTime}
                selectedDate={reservationDateTime.selectedDate}
            />

            <Time
                title="Horário final"
                type="end"
                selectedTime={reservationDateTime.endTime}
                setSelectedTime={setEndTime}
                comparator={reservationDateTime.startTime}
                selectedDate={reservationDateTime.selectedDate}
            />
        </div>
    );
}

export default TimeSelector;
