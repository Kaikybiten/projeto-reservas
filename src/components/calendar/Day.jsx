function Day({ numberDay, setDate, isSelected, isPast }) {
    return (
        <button
            className={`
                aspect-square
                flex items-center justify-center
                text-sm
                rounded-xl
                transition-all duration-150

                ${isPast ?
                    "bg-gray-100 text-gray-300 cursor-default"
                    : `
                        text-[#3F493C]
                        cursor-pointer
                        hover:bg-[#A8B19D]
                        hover:text-white
                        active:bg-[#929E86]
                        active:text-white
                    `
                }

                ${isSelected && !isPast ?
                    "bg-[#89967D] text-white rounded-2xl shadow-sm"
                    : ""
                }
            `}

            disabled={isPast}
            onClick={setDate}
        >
            {numberDay}
        </button>
    );
}

export default Day;