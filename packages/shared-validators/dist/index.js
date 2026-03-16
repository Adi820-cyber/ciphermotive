"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.paginationSchema = exports.caseCreateSchema = exports.addressSchema = void 0;
const zod_1 = require("zod");
exports.addressSchema = zod_1.z.object({
    address: zod_1.z.string().min(26).max(62),
    blockchain: zod_1.z.enum(['ethereum', 'bitcoin']),
});
exports.caseCreateSchema = zod_1.z.object({
    title: zod_1.z.string().min(3).max(100),
    description: zod_1.z.string().optional(),
    priority: zod_1.z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
});
exports.paginationSchema = zod_1.z.object({
    limit: zod_1.z.number().min(1).max(100).default(20),
    offset: zod_1.z.number().min(0).default(0),
});
