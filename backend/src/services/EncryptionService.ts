import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';

/**
 * EncryptionService - AES-256-CBC file encryption
 * Handles encryption and decryption of sensitive files
 */

// Encryption algorithm
const ALGORITHM = 'aes-256-cbc';
const KEY_LENGTH = 32; // 256 bits
const IV_LENGTH = 16;  // 128 bits

// Master encryption key (in production, this should come from secure key management)
const getMasterKey = (): string => {
  return process.env['ENCRYPTION_MASTER_KEY'] || 
    crypto.randomBytes(KEY_LENGTH).toString('hex').substring(0, KEY_LENGTH);
};

export interface EncryptionResult {
  encryptedPath: string;
  iv: string;
  checksum: string;
}

export class EncryptionService {
  
  /**
   * Generate a secure encryption key
   */
  static generateKey(): Buffer {
    return Buffer.from(getMasterKey().padEnd(KEY_LENGTH, '0').substring(0, KEY_LENGTH));
  }

  /**
   * Generate initialization vector
   */
  static generateIV(): Buffer {
    return crypto.randomBytes(IV_LENGTH);
  }

  /**
   * Calculate SHA-256 checksum of file
   */
  static async calculateChecksum(filePath: string): Promise<string> {
    const fileBuffer = await fs.readFile(filePath);
    return crypto.createHash('sha256').update(fileBuffer).digest('hex');
  }

  /**
   * Encrypt a file
   */
  static async encryptFile(
    inputPath: string,
    outputDir: string
  ): Promise<EncryptionResult> {
    try {
      // Read the file
      const fileData = await fs.readFile(inputPath);
      
      // Generate key and IV
      const key = this.generateKey();
      const iv = this.generateIV();
      
      // Create cipher
      const cipher = crypto.createCipheriv(ALGORITHM, key, iv);
      
      // Encrypt the data
      const encrypted = Buffer.concat([
        cipher.update(fileData),
        cipher.final()
      ]);
      
      // Generate unique filename for encrypted file
      const filename = `${crypto.randomUUID()}.enc`;
      const encryptedPath = path.join(outputDir, filename);
      
      // Write encrypted file
      await fs.writeFile(encryptedPath, encrypted);
      
      // Calculate checksum of original file
      const checksum = crypto.createHash('sha256').update(fileData).digest('hex');
      
      // Log encryption
      console.log(`âœ… File encrypted: ${path.basename(inputPath)} -> ${filename}`);
      
      return {
        encryptedPath,
        iv: iv.toString('hex'),
        checksum
      };
    } catch (error) {
      console.error('Encryption error:', error);
      throw new Error('Failed to encrypt file');
    }
  }

  /**
   * Decrypt a file
   */
  static async decryptFile(
    encryptedPath: string,
    ivHex: string
  ): Promise<Buffer> {
    try {
      // Read encrypted file
      const encryptedData = await fs.readFile(encryptedPath);
      
      // Get key and IV
      const key = this.generateKey();
      const iv = Buffer.from(ivHex, 'hex');
      
      // Create decipher
      const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
      
      // Decrypt the data
      const decrypted = Buffer.concat([
        decipher.update(encryptedData),
        decipher.final()
      ]);
      
      console.log(`âœ… File decrypted: ${path.basename(encryptedPath)}`);
      
      return decrypted;
    } catch (error) {
      console.error('Decryption error:', error);
      throw new Error('Failed to decrypt file');
    }
  }

  /**
   * Verify file integrity using checksum
   */
  static async verifyChecksum(filePath: string, expectedChecksum: string): Promise<boolean> {
    try {
      const actualChecksum = await this.calculateChecksum(filePath);
      return actualChecksum === expectedChecksum;
    } catch (error) {
      console.error('Checksum verification error:', error);
      return false;
    }
  }

  /**
   * Delete file securely (overwrite before delete)
   */
  static async secureDelete(filePath: string): Promise<void> {
    try {
      // Get file size
      const stats = await fs.stat(filePath);
      const fileSize = stats.size;
      
      // Overwrite with random data 3 times
      for (let i = 0; i < 3; i++) {
        const randomData = crypto.randomBytes(fileSize);
        await fs.writeFile(filePath, randomData);
      }
      
      // Delete the file
      await fs.unlink(filePath);
      
      console.log(`âœ… File securely deleted: ${path.basename(filePath)}`);
    } catch (error) {
      console.error('Secure delete error:', error);
      throw new Error('Failed to securely delete file');
    }
  }

  /**
   * Get file encryption info
   */
  static getEncryptionInfo() {
    return {
      algorithm: ALGORITHM,
      keyLength: KEY_LENGTH * 8, // in bits
      ivLength: IV_LENGTH * 8     // in bits
    };
  }
}

