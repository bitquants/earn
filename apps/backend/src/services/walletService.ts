import { ethers } from "ethers";
import crypto from "crypto";
import { logger } from "../utils/logger";

const ENCRYPTION_KEY = process.env.WALLET_ENCRYPTION_KEY || "";

if (!ENCRYPTION_KEY || ENCRYPTION_KEY.length < 32) {
  logger.warn("WALLET_ENCRYPTION_KEY not set or too short. Using development key.");
}

export class WalletService {
  private readonly algorithm = "aes-256-gcm";
  private readonly key: Buffer;

  constructor() {
    // Use provided key or generate a development key
    const keyString = ENCRYPTION_KEY || "dev-key-32-chars-long-for-testing!!";
    this.key = Buffer.from(keyString.slice(0, 32).padEnd(32, "0"));
  }

  /**
   * Generate a new HD wallet for a user-strategy pair
   */
  async generateWallet(userId: string, strategyId: string): Promise<{
    address: string;
    encryptedPrivateKey: string;
  }> {
    // Create deterministic seed from userId and strategyId
    const seed = crypto
      .createHash("sha256")
      .update(`${userId}:${strategyId}:${process.env.WALLET_SEED_SALT || "default-salt"}`)
      .digest();

    // Generate wallet from seed
    const wallet = ethers.HDNodeWallet.fromSeed(seed);
    
    // Encrypt private key
    const encryptedPrivateKey = this.encrypt(wallet.privateKey);

    return {
      address: wallet.address.toLowerCase(),
      encryptedPrivateKey,
    };
  }

  /**
   * Encrypt a private key
   */
  encrypt(text: string): string {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(this.algorithm, this.key, iv);
    
    let encrypted = cipher.update(text, "utf8", "hex");
    encrypted += cipher.final("hex");
    
    const authTag = cipher.getAuthTag();
    
    // Return iv:authTag:encrypted format
    return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted}`;
  }

  /**
   * Decrypt a private key
   */
  decrypt(encryptedData: string): string {
    const [ivHex, authTagHex, encrypted] = encryptedData.split(":");
    
    const iv = Buffer.from(ivHex, "hex");
    const authTag = Buffer.from(authTagHex, "hex");
    
    const decipher = crypto.createDecipheriv(this.algorithm, this.key, iv);
    decipher.setAuthTag(authTag);
    
    let decrypted = decipher.update(encrypted, "hex", "utf8");
    decrypted += decipher.final("utf8");
    
    return decrypted;
  }

  /**
   * Get wallet instance from encrypted key
   */
  getWallet(encryptedPrivateKey: string): ethers.Wallet {
    const privateKey = this.decrypt(encryptedPrivateKey);
    return new ethers.Wallet(privateKey);
  }
}