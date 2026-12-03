import { createValidator, toField } from "@/validators/createValidator";

/** Minimal shape of a zod schema, e.g. `z.object({...})`. zod itself is not a dependency. */
export interface ZodSchema {
    safeParseAsync(data: unknown): Promise<
        | { success: true; data: unknown }
        | { success: false; error: { issues: { path: PropertyKey[]; message: string }[] } }
    >;
}

/**
 * Validates the request with zod schemas.
 *
 *   router.post("/users", zodValidator({ body: createUserSchema }), AsyncHandler(createUser));
 */
export const zodValidator = createValidator<ZodSchema>(async (schema, data) => {
    const result = await schema.safeParseAsync(data);
    return result.success
        ? { ok: true, data: result.data }
        : {
            ok: false,
            issues: result.error.issues.map((i) => ({ field: toField(i.path), message: i.message })),
        };
});
