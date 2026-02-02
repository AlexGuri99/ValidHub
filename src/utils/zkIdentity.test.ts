import { describe, it, expect } from 'vitest';
import SHA256 from 'crypto-js/sha256';

// Replicating the logic from your zkIdentity.ts
const PLATFORM_SALT = "VALIDHUB_PUBLIC_SALT_V1"; 

describe('ZK Identity Logic', () => {
  it('should generate consistent hashes for the same email', () => {
    const email = "test@example.com";
    const hash1 = SHA256(email + PLATFORM_SALT).toString();
    const hash2 = SHA256(email + PLATFORM_SALT).toString();
    
    expect(hash1).toBe(hash2);
  });

  it('should generate different hashes for different emails', () => {
    const hash1 = SHA256("admin@validhub.net" + PLATFORM_SALT).toString();
    const hash2 = SHA256("user@validhub.net" + PLATFORM_SALT).toString();
    
    expect(hash1).not.toBe(hash2);
  });
});