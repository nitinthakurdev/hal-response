import { createValidator, toField } from "@/validators/createValidator";

/** Minimal shape of a joi schema, e.g. `Joi.object({...})`. joi itself is not a dependency. */
export interface JoiSchema {
    validateAsync(data: unknown, options?: Record<string, any>): Promise<unknown>;
}

/**
 * Validates the request with joi schemas.
 * Runs with `abortEarly: false` (report every error) and `stripUnknown: true`.
 *
 *   router.post("/users", joiValidator({ body: createUserSchema }), AsyncHandler(createUser));
 */
export const joiValidator = createValidator<JoiSchema>(async (schema, data) => {
    try {
        const value = await schema.validateAsync(data, { abortEarly: false, stripUnknown: true });
        return { ok: true, data: value };
    } catch (error: any) {
        if (!error?.isJoi) throw error;
        return {
            ok: false,
            issues: (error.details as any[]).map((d) => ({ field: toField(d.path), message: d.message })),
        };
    }
});
