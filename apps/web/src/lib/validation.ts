import DOMPurify from 'dompurify'

export const validateBlockchainAddress = (blockchain: string, address: string): boolean => {
    switch (blockchain.toLowerCase()) {
        case 'bitcoin':
        case 'btc':
            // General regex for BTC addresses (legacy, P2SH, and Bech32)
            return /^[13][a-km-zA-HJ-NP-Z1-9]{25,34}$|^bc1[ac-hj-np-z02-9]{11,71}$/.test(address)
        case 'ethereum':
        case 'eth':
            return /^0x[a-fA-F0-9]{40}$/.test(address)
        case 'solana':
        case 'sol':
            return /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address)
        default:
            return false
    }
}

export const sanitizeHTML = (html: string): string => {
    return DOMPurify.sanitize(html)
}

export const validateEmail = (email: string): boolean => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}
