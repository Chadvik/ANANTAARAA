import mongoose from 'mongoose';
import { UserModel } from './models/user.model';
import dotenv from 'dotenv';

dotenv.config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.DATABASE_URL as string);
    console.log('Connected to MongoDB...');

    const adminData = {
      name: "Super Admin",
      username: "admin",
      password: "Admin@123", // hashing handled by model
      phone: "+919999999999", // encryption handled by model
      role: "Admin"
    };

    // Delete old admin if exists
    const exists = await UserModel.findOne({ username: 'admin' });
    if (exists) {
      console.log('Admin already exists. Deleting to re-test encryption...');
      await UserModel.deleteOne({ _id: exists._id });
    }

    // Create new Admin (Triggers pre('save'))
    const admin = new UserModel(adminData);
    await admin.save();

    console.log('\n✅ Admin Created Successfully!');

    // ----- FIXED SECTION -----
    if (!mongoose.connection.db) {
      throw new Error("Database connection not initialized.");
    }

    const db = mongoose.connection.db;
    const rawUser = await db.collection('users').findOne({ username: 'admin' });

    console.log('\n🔍 DATABASE INSPECTION (Raw MongoDB Data):');
    console.log('------------------------------------------------');
    console.log(`username:  ${rawUser?.username}`);
    console.log(`password:  ${rawUser?.password}`);
    console.log(`phone:     ${rawUser?.phone}`);
    console.log(`phoneHash: ${rawUser?.phoneHash}`);
    console.log('------------------------------------------------');

    if (rawUser?.phone !== adminData.phone && rawUser?.password !== adminData.password) {
        console.log('🎉 SECURITY VERIFIED: Data is encrypted in the database.');
    } else {
        console.error('⚠️ SECURITY WARNING: Data stored in PLAIN TEXT!');
    }

    await mongoose.disconnect();
  } catch (error) {
    console.error('Error:', error);
  }
};

seedAdmin();
