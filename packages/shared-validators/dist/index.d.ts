import { z } from 'zod';
export declare const addressSchema: z.ZodObject<{
    address: z.ZodString;
    blockchain: z.ZodEnum<["ethereum", "bitcoin"]>;
}, "strip", z.ZodTypeAny, {
    address: string;
    blockchain: "ethereum" | "bitcoin";
}, {
    address: string;
    blockchain: "ethereum" | "bitcoin";
}>;
export declare const caseCreateSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    priority: z.ZodDefault<z.ZodEnum<["low", "medium", "high", "critical"]>>;
}, "strip", z.ZodTypeAny, {
    title: string;
    priority: "low" | "medium" | "high" | "critical";
    description?: string | undefined;
}, {
    title: string;
    description?: string | undefined;
    priority?: "low" | "medium" | "high" | "critical" | undefined;
}>;
export declare const paginationSchema: z.ZodObject<{
    limit: z.ZodDefault<z.ZodNumber>;
    offset: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    offset: number;
}, {
    limit?: number | undefined;
    offset?: number | undefined;
}>;
