import prisma from "../../../lib/prisma";
import { validateFields, hasCorruptedBody } from "../../../utils/routesUtils";

export async function PUT(request) {
    try {
        const { company_id, email, entra_oid } = await request.json();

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
                email,
                status: "invited",
                companyId: company_id,
            },
        });

        if (!user) {
            return Response.json(
                {
                    message:
                        "Usuário não localizado ou convite não está mais ativo.",
                },
                { status: 404 },
            );
        }

        const updatedUser = await prisma.user.update({
            where: {
                id: user.id,
            },
            data: {
                status: "active",
                entraOid: entra_oid,
            },
            select: {
                id: true,
                email: true,
                role: true,
                status: true,
            },
        });

        return Response.json(updatedUser, { status: 200 });
    } catch (erro) {
        console.log(erro);

        return Response.json(
            { message: "Não foi possível concluir a atualização do usuário." },
            { status: 500 },
        );
    }
}
