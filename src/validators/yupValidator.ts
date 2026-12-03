import { createValidator, toField } from "@/validators/createValidator";

/** Minimal shape of a yup schema, e.g. `yup.object({...})`. yup itself is not a dependency. */
export interface YupSchema {
    validate(data: unknown, options?: Record<string, any>): Promise<unknown>;
}

/**
 * Validates the request with yup schemas.
 * Runs with `abortEarly: false` (report every error) and `stripUnknown: true`.
 *
 *   router.post("/users", yupValidator({ body: createUserSchema }), AsyncHandler(createUser));
 */
export const yupValidator = createValidator<YupSchema>(async (schema, data) => {
    try {
        const value = await schema.validate(data, { abortEarly: false, stripUnknown: true });
        return { ok: true, data: value };
    } catch (error: any) {
        if (error?.name !== "ValidationError") throw error;
        const list: any[] = error.inner?.length ? error.inner : [error];
        return {
            ok: false,
            issues: list.map((e) => ({ field: toField(e.path), message: e.message })),
        };
    }
});
