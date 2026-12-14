import { minutesToHours } from "../../utils/companyUtils";

function CompanyHeader({ companyName = "Company Name", minutesBalance }) {
    return (
        <dl className="flex items-center gap-6">
            <div className="text-right">
                <dt className="text-xs text-gray-400">Empresa</dt>

                <dd className="font-medium text-gray-700">{companyName}</dd>
            </div>

            <div className="h-10 w-px bg-gray-200" aria-hidden="true" />

            <div className="bg-[#89967D]/10 rounded-xl px-4 py-2">
                <dt className="text-xs text-[#89967D]">Saldo disponível</dt>

                <dd className="text-lg font-semibold text-[#89967D]">
                    {minutesToHours(minutesBalance)}
                </dd>
            </div>
        </dl>
    );
}

export default CompanyHeader;
