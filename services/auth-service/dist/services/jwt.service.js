import jwt from 'jsonwebtoken';
import fs from 'fs';
import crypto from 'crypto';
// In production, load from secure Vault/Env. For dev, fallback to secret string.
let privateKey;
try {
    privateKey = fs.readFileSync(process.env.JWT_PRIVATE_KEY_PATH || './keys/private.pem', 'utf8');
}
catch (e) {
    privateKey = process.env.SECRET_KEY || 'changeme_supersecretkey_for_dev_only';
}
export function generateAccessToken(userId, role) {
    const expiresIn = parseInt(process.env.JWT_ACCESS_TOKEN_EXPIRE_HOURS || '8') + 'h';
    // Use RS256 if we have a real PEM key, otherwise fallback to HS256 for dev simplicity
    const algorithm = privateKey.includes('BEGIN') ? 'RS256' : 'HS256';
    return jwt.sign({ sub: userId, role }, privateKey, { algorithm: algorithm, expiresIn });
}
export function generateRefreshToken() {
    return crypto.randomBytes(48).toString('base64url');
}
export function verifyToken(token) {
    let publicKey;
    try {
        publicKey = fs.readFileSync(process.env.JWT_PUBLIC_KEY_PATH || './keys/public.pem', 'utf8');
    }
    catch (e) {
        publicKey = process.env.SECRET_KEY || 'changeme_supersecretkey_for_dev_only';
    }
    const algorithm = publicKey.includes('BEGIN') ? 'RS256' : 'HS256';
    return jwt.verify(token, publicKey, { algorithms: [algorithm] });
}
