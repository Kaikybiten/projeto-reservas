function CalendarControls({ date, setDate, today }) {
    const Month = [
        "Janeiro",
        "Fevereiro",
        "Março",
        "Abril",
        "Maio",
        "Junho",
        "Julho",
        "Agosto",
        "Setembro",
        "Outubro",
        "Novembro",
        "Dezembro",
    ];

    function nextMonth() {
        const newDate = new Date(date.getFullYear(), date.getMonth() + 1, 1);

        setDate(newDate);
    }

    function previousMonth() {
        const calendarYear = date.getFullYear();
        const calendarMonth = date.getMonth();

        const currentYear = today.getFullYear();
        const currentMonth = today.getMonth();

        const canGoBack =
            calendarYear > currentYear ||
            (calendarYear === currentYear && calendarMonth > currentMonth);

        if (canGoBack) {
            const newDate = new Date(calendarYear, calendarMonth - 1, 1);

            setDate(newDate);
        }
    }

    return (
        <header className="grid grid-cols-3 items-center mb-4">
            <button
                className="
            w-9 h-9
            mx-auto
            rounded-xl
            text-[#566052]
            cursor-pointer
            hover:bg-[#A8B19D]
            hover:text-white
            active:bg-[#929E86]
            transition-colors
        "
                type="button"
                aria-label="Mês anterior"
                onClick={previousMonth}
            >
                ←
            </button>

            <h2
                id="calendar-title"
                className="text-center font-semibold text-[#3F493C]"
            >
                {`${Month[date.getMonth()]} ${date.getFullYear()}`}
            </h2>

            <button
                className="
            w-9 h-9
            mx-auto
            rounded-xl
            text-[#566052]
            cursor-pointer
            hover:bg-[#A8B19D]
            hover:text-white
            active:bg-[#929E86]
            transition-colors
        "
                type="button"
                aria-label="Próximo mês"
                onClick={nextMonth}
            >
                →
            </button>
        </header>
    );
}

export default CalendarControls;
