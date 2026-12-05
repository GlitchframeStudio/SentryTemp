import { EncryptionService } from '../../services/EncryptionService';
import crypto from 'crypto';
import fs from 'fs/promises';

// Mock dependencies
jest.mock('fs/promises');
jest.mock('crypto');

describe('EncryptionService', () => {
  const mockFileData = Buffer.from('test file content');
  const mockEncryptedData = Buffer.from('encrypted content');
  const mockIV = 'abcdef1234567890';
  const mockChecksum = '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('generateKey', () => {
    it('should generate a 32-byte encryption key', () => {
      // Set a test master key to avoid crypto.randomBytes during key generation
      process.env.ENCRYPTION_MASTER_KEY = 'test-master-key-32-characters!!';
      
      const key = EncryptionService.generateKey();

      expect(key).toBeInstanceOf(Buffer);
      expect(key.length).toBe(32);
      
      delete process.env.ENCRYPTION_MASTER_KEY;
    });
  });

  describe('generateIV', () => {
    it('should generate a 16-byte IV', () => {
      const mockRandomBytes = Buffer.from('0123456789abcdef');
      (crypto.randomBytes as jest.Mock).mockReturnValue(mockRandomBytes);

      const iv = EncryptionService.generateIV();

      expect(crypto.randomBytes).toHaveBeenCalledWith(16);
      expect(iv).toEqual(mockRandomBytes);
    });
  });


  describe('calculateChecksum', () => {
    it('should calculate SHA-256 checksum of file', async () => {
      (fs.readFile as jest.Mock).mockResolvedValue(mockFileData);
      const mockHash = {
        update: jest.fn().mockReturnThis(),
        digest: jest.fn().mockReturnValue(mockChecksum)
      };
      (crypto.createHash as jest.Mock).mockReturnValue(mockHash);

      const result = await EncryptionService.calculateChecksum('/path/to/file.txt');

      expect(fs.readFile).toHaveBeenCalledWith('/path/to/file.txt');
      expect(crypto.createHash).toHaveBeenCalledWith('sha256');
      expect(mockHash.update).toHaveBeenCalledWith(mockFileData);
      expect(result).toBe(mockChecksum);
    });

    it('should handle file read errors', async () => {
      (fs.readFile as jest.Mock).mockRejectedValue(new Error('File not found'));

      await expect(EncryptionService.calculateChecksum('/invalid/path.txt'))
        .rejects.toThrow('File not found');
    });
  });

  describe('encryptFile', () => {
    it('should encrypt a file successfully', async () => {
      const mockCipher = {
        update: jest.fn().mockReturnValue(Buffer.from('part1')),
        final: jest.fn().mockReturnValue(Buffer.from('part2'))
      };
      const mockUUID = 'test-uuid-1234';

      const mockIVBuffer = Buffer.from(mockIV, 'hex');
      const mockHashObj = {
        update: jest.fn().mockReturnThis(),
        digest: jest.fn().mockReturnValue(mockChecksum)
      };

      (fs.readFile as jest.Mock).mockResolvedValue(mockFileData);
      (crypto.randomBytes as jest.Mock).mockReturnValue(mockIVBuffer);
      (crypto.randomUUID as jest.Mock).mockReturnValue(mockUUID);
      (crypto.createCipheriv as jest.Mock).mockReturnValue(mockCipher);
      (crypto.createHash as jest.Mock).mockReturnValue(mockHashObj);
      (fs.writeFile as jest.Mock).mockResolvedValue(undefined);

      const result = await EncryptionService.encryptFile(
        '/path/input.txt',
        '/path/output'
      );

      expect(fs.readFile).toHaveBeenCalledWith('/path/input.txt');
      expect(crypto.createCipheriv).toHaveBeenCalledWith('aes-256-cbc', expect.any(Buffer), mockIVBuffer);
      expect(fs.writeFile).toHaveBeenCalled();
      expect(result).toHaveProperty('encryptedPath');
      expect(result).toHaveProperty('iv');
      expect(result).toHaveProperty('checksum', mockChecksum);
      expect(result.encryptedPath).toContain(mockUUID);
    });

    it('should handle encryption errors', async () => {
      (fs.readFile as jest.Mock).mockRejectedValue(new Error('Read error'));

      await expect(EncryptionService.encryptFile('/input.txt', '/output'))
        .rejects.toThrow('Failed to encrypt file');
    });
  });


  describe('decryptFile', () => {
    it('should decrypt a file successfully', async () => {
      // Set a test master key to avoid crypto.randomBytes during key generation
      process.env.ENCRYPTION_MASTER_KEY = 'test-master-key-32-characters!!';
      
      const mockDecipher = {
        update: jest.fn().mockReturnValue(Buffer.from('decrypted1')),
        final: jest.fn().mockReturnValue(Buffer.from('decrypted2'))
      };

      (fs.readFile as jest.Mock).mockResolvedValue(mockEncryptedData);
      (crypto.createDecipheriv as jest.Mock).mockReturnValue(mockDecipher);

      const result = await EncryptionService.decryptFile(
        '/path/encrypted.enc',
        mockIV
      );

      expect(fs.readFile).toHaveBeenCalledWith('/path/encrypted.enc');
      expect(crypto.createDecipheriv).toHaveBeenCalledWith(
        'aes-256-cbc',
        expect.any(Buffer),
        Buffer.from(mockIV, 'hex')
      );
      expect(result).toBeInstanceOf(Buffer);
      
      delete process.env.ENCRYPTION_MASTER_KEY;
    });

    it('should handle decryption errors', async () => {
      (fs.readFile as jest.Mock).mockRejectedValue(new Error('Read error'));

      await expect(EncryptionService.decryptFile('/encrypted.enc', mockIV))
        .rejects.toThrow('Failed to decrypt file');
    });
  });

  describe('verifyChecksum', () => {
    it('should return true for matching checksums', async () => {
      (fs.readFile as jest.Mock).mockResolvedValue(mockFileData);
      const mockHash = {
        update: jest.fn().mockReturnThis(),
        digest: jest.fn().mockReturnValue(mockChecksum)
      };
      (crypto.createHash as jest.Mock).mockReturnValue(mockHash);

      const result = await EncryptionService.verifyChecksum('/path/file.txt', mockChecksum);

      expect(result).toBe(true);
    });

    it('should return false for non-matching checksums', async () => {
      (fs.readFile as jest.Mock).mockResolvedValue(mockFileData);
      const mockHash = {
        update: jest.fn().mockReturnThis(),
        digest: jest.fn().mockReturnValue('differentchecksum')
      };
      (crypto.createHash as jest.Mock).mockReturnValue(mockHash);

      const result = await EncryptionService.verifyChecksum('/path/file.txt', mockChecksum);

      expect(result).toBe(false);
    });

    it('should return false on verification errors', async () => {
      (fs.readFile as jest.Mock).mockRejectedValue(new Error('File error'));

      const result = await EncryptionService.verifyChecksum('/path/file.txt', mockChecksum);

      expect(result).toBe(false);
    });
  });

  describe('secureDelete', () => {

    it('should securely delete a file', async () => {
      const mockStats = { size: 1024 };
      const mockRandomData = Buffer.from('random');

      (fs.stat as jest.Mock).mockResolvedValue(mockStats);
      (crypto.randomBytes as jest.Mock).mockReturnValue(mockRandomData);
      (fs.writeFile as jest.Mock).mockResolvedValue(undefined);
      (fs.unlink as jest.Mock).mockResolvedValue(undefined);

      await EncryptionService.secureDelete('/path/file.txt');

      expect(fs.stat).toHaveBeenCalledWith('/path/file.txt');
      expect(crypto.randomBytes).toHaveBeenCalledWith(1024);
      expect(fs.writeFile).toHaveBeenCalledTimes(3); // Overwrite 3 times
      expect(fs.unlink).toHaveBeenCalledWith('/path/file.txt');
    });

    it('should handle secure delete errors', async () => {
      (fs.stat as jest.Mock).mockRejectedValue(new Error('File not found'));

      await expect(EncryptionService.secureDelete('/path/file.txt'))
        .rejects.toThrow('Failed to securely delete file');
    });
  });

  describe('getEncryptionInfo', () => {
    it('should return encryption algorithm information', () => {
      const info = EncryptionService.getEncryptionInfo();

      expect(info).toEqual({
        algorithm: 'aes-256-cbc',
        keyLength: 256,
        ivLength: 128
      });
    });
  });
});

