import Image from "next/image";
import { getImage } from "../services/rooms";
import { formatedDate } from "../utils/dateUtils";
import { useState } from "react";

function Modal({ reservation, room, company, onConfirm, onCancel }) {
    const [coffeeBreak, setCoffeeBreak] = useState(false);
    const [notes, setNotes] = useState("");

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-3xl overflow-hidden rounded-3xl bg-white shadow-2xl">
                <div className="grid md:grid-cols-2">
                    <div className="relative min-h-72">
                        <Image
                            className="w-62.5 h-62.5 object-cover"
                            src={getImage(room)}
                            alt={room.name}
                            width={250}
                            height={250}
                        />

                        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/60 to-transparent p-6 text-white">
                            <p className="text-sm opacity-80">
                                Sala selecionada
                            </p>

                            <h3 className="text-2xl font-semibold">
                                {room.name}
                            </h3>
                        </div>
                    </div>

                    <div className="p-5 md:p-6">
                        <h2 className="mb-3 text-2xl font-semibold text-gray-800">
                            Confirmar reserva
                        </h2>

                        <dl className="grid grid-cols-2 gap-x-6 gap-y-2">
                            <div className="col-span-2">
                                <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">
                                    Empresa
                                </dt>
                                <dd className="mt-1 text-sm font-medium text-gray-700">
                                    {company.company_name}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">
                                    Data
                                </dt>
                                <dd className="mt-1 text-sm font-medium text-gray-700">
                                    {formatedDate(reservation.reservation_date)
                                        .split("-")
                                        .toReversed()
                                        .join("/")}
                                </dd>
                            </div>

                            <div>
                                <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">
                                    Horário
                                </dt>
                                <dd className="mt-1 text-sm font-medium text-gray-700">
                                    {reservation.start_time} -{" "}
                                    {reservation.end_time}
                                </dd>
                            </div>

                            <div className="col-span-2">
                                <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">
                                    Responsável
                                </dt>
                                <dd className="mt-1 text-sm font-medium text-gray-700">
                                    {company.username}
                                </dd>
                            </div>

                            <div className="col-span-2">
                                <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">
                                    Telefone
                                </dt>
                                <dd className="mt-1 text-sm font-medium text-gray-700">
                                    {company.phone || "Não informado"}
                                </dd>
                            </div>
                        </dl>

                        <div className="my-3 h-px bg-gray-200" />

                        <div className="space-y-2">
                            <div>
                                <label
                                    htmlFor="people_count"
                                    className="mb-1.5 block text-sm font-medium text-gray-700"
                                >
                                    Quantidade de pessoas
                                </label>

                                <input
                                    id="people_count"
                                    type="number"
                                    min="1"
                                    max={room.seats}
                                    onChange={(e) => {
                                        if (
                                            Number(e.target.value) > room.seats
                                        ) {
                                            e.target.value = room.seats;
                                        }
                                    }}
                                    className="
                                        w-full
                                        rounded-xl
                                        border border-gray-300
                                        px-3 py-2
                                        text-sm
                                        outline-none
                                        transition
                                        focus:border-[#89967D]
                                        focus:ring-2
                                        focus:ring-[#89967D]/20
                                    "
                                />
                            </div>

                            <label
                                htmlFor="coffee_break"
                                className="
                                    flex cursor-pointer items-center justify-between
                                    rounded-xl border border-gray-200
                                    px-4 py-2
                                    transition
                                    hover:bg-gray-50
                                "
                            >
                                <span className="text-sm font-medium text-gray-700">
                                    Coffee break
                                </span>

                                <input
                                    id="coffee_break"
                                    type="checkbox"
                                    checked={coffeeBreak}
                                    onChange={(e) =>
                                        setCoffeeBreak(e.target.checked)
                                    }
                                    className="
                                        h-4 w-4
                                        accent-[#89967D]
                                        cursor-pointer
                                    "
                                />
                            </label>

                            <div>
                                <label
                                    htmlFor="notes"
                                    className="mb-1.5 block text-sm font-medium text-gray-700"
                                >
                                    Observações
                                </label>

                                <textarea
                                    id="notes"
                                    rows="2"
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    placeholder="Adicione alguma observação..."
                                    className="
                                        w-full
                                        resize-none
                                        rounded-xl
                                        border border-gray-300
                                        px-3 py-2
                                        text-sm
                                        outline-none
                                        transition
                                        placeholder:text-gray-400
                                        focus:border-[#89967D]
                                        focus:ring-2
                                        focus:ring-[#89967D]/20
                                    "
                                />
                            </div>
                        </div>

                        <div className="mt-4 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={onCancel}
                                className="
                                    rounded-full
                                    border border-gray-300
                                    px-5 py-2.5
                                    text-sm font-semibold
                                    text-gray-600
                                    transition
                                    hover:bg-gray-100
                                    cursor-pointer
                                "
                            >
                                Cancelar
                            </button>

                            <button
                                type="button"
                                onClick={async () =>
                                    await onConfirm({
                                        company_id: company.company_id,
                                        room_id: room.id,
                                        reservation_date:
                                            reservation.reservation_date,
                                        start_time: reservation.start_time,
                                        end_time: reservation.end_time,
                                        responsible_name: company.username,
                                        contact_phone: company.phone,
                                        people_count: document.getElementById(
                                            "people_count",
                                        ).value
                                            ? Number(
                                                  document.getElementById(
                                                      "people_count",
                                                  ).value,
                                              )
                                            : null,
                                        coffee_break: coffeeBreak,
                                        notes: notes,
                                    })
                                }
                                className="
                                    rounded-full
                                    bg-[#89967D]
                                    px-5 py-2.5
                                    text-sm font-semibold
                                    text-white
                                    transition
                                    hover:bg-[#7A886F]
                                    active:scale-95
                                    cursor-pointer
                                "
                            >
                                Confirmar reserva
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Modal;
