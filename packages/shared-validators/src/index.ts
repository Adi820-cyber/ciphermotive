import { z } from 'zod';

export const addressSchema = z.object({
    address: z.string().min(26).max(62),
    blockchain: z.enum(['ethereum', 'bitcoin', 'solana', 'polygon']),
});

export const transactionSchema = z.object({
    hash: z.string(),
    blockchain: z.string(),
    from: z.string(),
    to: z.string(),
    value: z.string(),
    asset: z.string(),
    timestamp: z.string(),
});

export const alertSchema = z.object({
    type: z.string(),
    severity: z.enum(['low', 'medium', 'high', 'critical']),
    address: z.string(),
    blockchain: z.string(),
    message: z.string(),
    tx_hash: z.string().optional(),
});

export const caseCreateSchema = z.object({
    title: z.string().min(3).max(100),
    description: z.string().optional(),
    priority: z.enum(['low', 'medium', 'high', 'critical']).default('medium'),
});

export const osintFindingSchema = z.object({
    address: z.string(),
    blockchain: z.string(),
    source: z.string(),
    url: z.string().url().optional(),
    content: z.string(),
    confidence: z.number().min(0).max(1),
});

export const paginationSchema = z.object({
    limit: z.number().min(1).max(100).default(20),
    offset: z.number().min(0).default(0),
});
