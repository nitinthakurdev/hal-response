import { createValidator } from "@/validators/createValidator";

/**
 * Minimal shape of a compiled VineJS validator:
 * `vine.compile(vine.object({...}))`. VineJS itself is not a dependency.
 */
export interface VineSchema {
    tryValidate(data: unknown): Promise<[any, unknown]>;
}

/**
 * Validates the request with compiled VineJS validators.
 *
 *   const createUser = vine.compile(vine.object({ email: vine.string().email() }));
 *   router.post("/users", vineValidator({ body: createUser }), AsyncHandler(createUserController));
 */
export const vineValidator = createValidator<VineSchema>(async (schema, data) => {
    const [error, value] = await schema.tryValidate(data);
    if (!error) return { ok: true, data: value };
    if (!Array.isArray(error.messages)) throw error;
    return {
        ok: false,
        issues: (error.messages as any[]).map((m) => ({ field: String(m.field ?? ""), message: m.message })),
    };
});
