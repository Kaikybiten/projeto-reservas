export function validateFields(requiredFields) {
    return Object.entries(requiredFields)
        .filter(
            ([key, value]) =>
                value === undefined || value === null || value === "",
        )
        .map(([key]) => key);
}

export function hasCorruptedBody(body) {
    for (const [key, value] of Object.entries(body)) {
        if (typeof value === "string" && value.includes("�")) {
            return key;
        }
    }

    return null;
}
