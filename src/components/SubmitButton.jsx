export default function SubmitButton({ confirm, statusSubmit }) {
    return (
        <button
            onClick={() => confirm()}
            disabled={statusSubmit !== "idle"}
            className={`
                m-auto
                mb-5
                h-10
                flex items-center justify-center
                border-2
                font-semibold
                text-sm
                transition-all duration-300

                ${
                    statusSubmit === "idle"
                        ? `
                        w-32
                        rounded-full
                        border-[#89967D]
                        text-[#89967D]
                        bg-white
                        hover:bg-[#89967D]
                        hover:text-white
                        cursor-pointer
                    `
                        : "cursor-none"
                }

                ${
                    statusSubmit === "loading"
                        ? `
                        w-10
                        rounded-full
                        border-gray-300
                        border-l-[#89967D]
                        animate-spin
                    `
                        : ""
                }

                ${
                    statusSubmit === "success"
                        ? `
                        w-10
                        rounded-full
                        border-[#89967D]
                        bg-[#89967D]
                        text-white
                    `
                        : ""
                }
            `}
        >
            {statusSubmit === "idle" && "RESERVAR"}
            {statusSubmit === "success" && "✓"}
        </button>
    );
}
