import { describe, it, expect } from 'vitest'
import { validateBlockchainAddress, validateEmail, sanitizeHTML } from './validation'

describe('Validation Utilities', () => {
    describe('validateBlockchainAddress', () => {
        it('should validate Ethereum addresses', () => {
            expect(validateBlockchainAddress('eth', '0x1234567890123456789012345678901234567890')).toBe(true)
            expect(validateBlockchainAddress('eth', 'invalid')).toBe(false)
        })

        it('should validate Bitcoin addresses', () => {
            expect(validateBlockchainAddress('btc', '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa')).toBe(true)
            expect(validateBlockchainAddress('btc', 'invalid')).toBe(false)
        })

        it('should validate Solana addresses', () => {
            expect(validateBlockchainAddress('sol', 'HN7c6Dq8ot7M7979K3y186vD665fSKhfzt/+L1zSkyEF')).toBe(false) // Has special char
            expect(validateBlockchainAddress('sol', 'HN7c6Dq8ot7M7979K3y186vD665fSKhfztLC1zSkyEF')).toBe(true)
        })
    })

    describe('validateEmail', () => {
        it('should validate correct emails', () => {
            expect(validateEmail('test@example.com')).toBe(true)
            expect(validateEmail('invalid-email')).toBe(false)
        })
    })

    describe('sanitizeHTML', () => {
        it('should remove script tags', () => {
            const input = '<script>alert("xss")</script><p>Hello</p>'
            expect(sanitizeHTML(input)).toBe('<p>Hello</p>')
        })

        it('should allow safe tags', () => {
            const input = '<div class="test">Safe Content</div>'
            expect(sanitizeHTML(input)).toBe('<div class="test">Safe Content</div>')
        })
    })
})
