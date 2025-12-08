import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { UserModel } from './models/user.model';
import { encrypt, hashData } from './utils/encryption';

dotenv.config();

const migrateData = async () => {
  try {
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL is missing in .env");
    }

    await mongoose.connect(process.env.DATABASE_URL);
    console.log('🔌 Connected to MongoDB for Migration...');

    // 1. Fetch users including hidden fields (phone, email)
    const users = await UserModel.find({}).select('+phone +email +phoneHash +emailHash');
    
    console.log(`\nFound ${users.length} users. Checking for un-encrypted data...`);
    
    let updatedCount = 0;
    let skippedCount = 0;

    for (const user of users) {
      let isModified = false;

      // --- MIGRATE PHONE ---
      // Check if phone exists and is NOT already encrypted (doesn't contain ':')
      if (user.phone && !user.phone.includes(':')) {
        const plainPhone = user.phone;
        
        // 1. Generate Hash for searching
        user.phoneHash = hashData(plainPhone);
        
        // 2. Encrypt for storage
        user.phone = encrypt(plainPhone);
        
        isModified = true;
        console.log(`   > Encrypting Phone for user: ${user.username}`);
      }

      // --- MIGRATE EMAIL ---
      if (user.email && !user.email.includes(':')) {
        const plainEmail = user.email;
        
        // 1. Generate Hash
        user.emailHash = hashData(plainEmail);
        
        // 2. Encrypt
        user.email = encrypt(plainEmail);
        
        isModified = true;
        console.log(`   > Encrypting Email for user: ${user.username}`);
      }

      // --- SAVE IF CHANGED ---
      if (isModified) {
        // We use updateOne instead of save() to avoid triggering the pre-save hook 
        // a second time, which might double-encrypt if not careful.
        await UserModel.updateOne(
          { _id: user._id },
          { 
            $set: { 
              phone: user.phone, 
              phoneHash: user.phoneHash,
              email: user.email,
              emailHash: user.emailHash
            } 
          }
        );
        updatedCount++;
      } else {
        skippedCount++;
      }
    }

    console.log('\n===========================================');
    console.log(`✅ Migration Complete`);
    console.log(`🔒 Encrypted: ${updatedCount} users`);
    console.log(`⏩ Skipped:   ${skippedCount} users (Already secure)`);
    console.log('===========================================\n');

    process.exit(0);
  } catch (error) {
    console.error('❌ Migration Failed:', error);
    process.exit(1);
  }
};

migrateData();