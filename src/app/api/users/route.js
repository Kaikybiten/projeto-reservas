import prisma from "../../../lib/prisma";
import { validateFields, hasCorruptedBody } from "../../../utils/routesUtils";

export async function GET(request) {
    try {
        const searchParams = new URL(request.url).searchParams;

        const email = searchParams.get("email");
        const entra_oid = searchParams.get("entra_oid");
        const company_id = searchParams.get("company_id");

        const requiredFields = {
            email,
            entra_oid,
            company_id,
        };

        const missingFields = validateFields(requiredFields);

        if (missingFields.length) {
            return Response.json(
                {
                    message: `Dados obrigatórios não informados.\n${missingFields.join(", ")}`,
                },
                { status: 400 },
            );
        }

        const corruptedField = hasCorruptedBody(requiredFields);

        if (corruptedField) {
            return Response.json(
                {
                    message: `Problema de codificação no campo '${corruptedField}'. Envie os dados em UTF-8.`,
                },
                { status: 400 },
            );
        }

        const user = await prisma.user.findFirst({
            where: {
                entraOid: entra_oid,
                email,
                status: "active",
                companyId: company_id,
            },
            select: {
                name: true,
                role: true,
                company: {
                    select: {
                        id: true,
                        name: true,
                        minutesBalance: true,
                        phone: true,
                    },
                },
            },
        });

        if (!user) {
            return Response.json(
                {
                    message:
                        "Dados do usuário não correspondem a nenhuma empresa registrada.",
                },
                { status: 404 },
            );
        }

        const userCompany = {
            username: user.name,
            role: user.role,
            company_id: user.company.id,
            company_name: user.company.name,
            minutes_balance: user.company.minutesBalance,
            phone: user.company.phone,
        };

        return Response.json(userCompany, { status: 200 });
    } catch (erro) {
        console.error(erro);

        return Response.json(
            { message: "Erro ao obter dados da empresa." },
            { status: 500 },
        );
    }
}
