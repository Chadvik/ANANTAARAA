import { encrypt, decrypt, hashData } from './utils/encryption';
import bcrypt from 'bcryptjs';

const runTest = async () => {
  console.log('🔒 --- STARTING ENCRYPTION TEST --- 🔒\n');

  // 1. Test AES-256 Encryption
  const originalPhone = "+919876543210";
  const encryptedPhone = encrypt(originalPhone);
  const decryptedPhone = decrypt(encryptedPhone);

  console.log('1. AES-256 Check:');
  console.log(`   Original:  ${originalPhone}`);
  console.log(`   Encrypted: ${encryptedPhone}`); // Should look like "iv:ciphertext"
  console.log(`   Decrypted: ${decryptedPhone}`);
  
  if (originalPhone === decryptedPhone && originalPhone !== encryptedPhone) {
    console.log('   ✅ AES-256 Logic PASS\n');
  } else {
    console.error('   ❌ AES-256 Logic FAIL\n');
  }

  // 2. Test Deterministic Hashing
  const hash1 = hashData(originalPhone);
  const hash2 = hashData(originalPhone);

  console.log('2. Hashing Check:');
  console.log(`   Hash 1: ${hash1}`);
  console.log(`   Hash 2: ${hash2}`);

  if (hash1 === hash2) {
    console.log('   ✅ Hashing Logic PASS (Deterministic)\n');
  } else {
    console.error('   ❌ Hashing Logic FAIL (Non-deterministic)\n');
  }

  // 3. Test Password Hashing
  const password = "Admin@123";
  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);
  const isMatch = await bcrypt.compare(password, hashedPassword);

  console.log('3. Bcrypt Check:');
  console.log(`   Password: ${password}`);
  console.log(`   Hash:     ${hashedPassword}`);
  console.log(`   Match:    ${isMatch}`);

  if (isMatch) {
    console.log('   ✅ Bcrypt Logic PASS\n');
  } else {
    console.error('   ❌ Bcrypt Logic FAIL\n');
  }
};

runTest();