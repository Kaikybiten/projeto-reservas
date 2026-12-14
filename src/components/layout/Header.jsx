import CompanyHeader from "../company/CompanyHeader";

function Header({ companyName, minutesBalance }) {
    return (
        <header className="w-full bg-white border-b border-gray-200">
            <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-[#89967D] mb-1">
                        Reserva de salas
                    </p>

                    <h1 className="text-2xl font-semibold text-gray-800">
                        Área de Reservas
                    </h1>
                </div>

                <CompanyHeader
                    companyName={companyName}
                    minutesBalance={minutesBalance}
                />
            </div>
        </header>
    );
}

export default Header;
