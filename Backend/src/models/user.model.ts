import mongoose, { Schema, Document, Model } from 'mongoose';
import bcrypt from 'bcryptjs';
import { encrypt, decrypt, hashData } from '../utils/encryption';

export interface IUser extends Document {
  name: string;
  username: string;
  email?: string;
  phone?: string;
  // Security Fields
  emailHash?: string; 
  phoneHash?: string; 
  password?: string;
  role: 'Member' | 'Admin' | 'Staff';
  // ... existing fields
  profileImage?: string;
  fcmTokens?: string[];
  latitude?: number;
  longitude?: number;
  locationUpdatedAt?: Date;
  comparePassword(candidate: string): Promise<boolean>;
  getDecryptedData(): {
    id: any;
    phone?: string;
    email?: string;
    [key: string]: any;
  };
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    username: { 
      type: String, required: [true, 'Username is required'], unique: true, trim: true, lowercase: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [20, 'Username cannot exceed 20 characters']
    },
    // Hide encrypted fields by default
    email: { type: String, trim: true, select: false },
    phone: { type: String, trim: true, select: false },
    
    // Store hashes for searching
    emailHash: { type: String, unique: true, sparse: true, select: false },
    phoneHash: { type: String, unique: true, sparse: true, select: false },

    password: { type: String, select: false }, // Hashed password for Admin
    role: { type: String, enum: ['Member', 'Admin', 'Staff'], default: 'Member' },

    profileImage: { type: String, default: null },
    fcmTokens: { type: [String], default: [], select: false },
    latitude: { type: Number, default: null },
    longitude: { type: Number, default: null },
    locationUpdatedAt: { type: Date, default: null }
  },
  { 
    timestamps: true,

    toJSON: {
      transform: function (_: any, ret: any) {
        ret.id = ret._id;
    
        delete ret._id;
        delete ret.__v;
        delete ret.password;
    
        return ret;
      }
    }
    
    
    
  }
);

// Middleware: Encrypt Phone/Email and Hash Password
userSchema.pre('save', async function (next) {
  const user = this;

  // 1. Encrypt Phone
  if (user.isModified('phone') && user.phone) {
    user.phoneHash = hashData(user.phone); 
    user.phone = encrypt(user.phone);      
  }
  // 2. Encrypt Email
  if (user.isModified('email') && user.email) {
    user.emailHash = hashData(user.email);
    user.email = encrypt(user.email);
  }
  // 3. Hash Password
  if (user.isModified('password') && user.password) {
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(user.password, salt);
  }
  next();
});

// Decrypt method
userSchema.methods.getDecryptedData = function () {
  return {
    ...this.toObject(),
    id: this._id,
    phone: this.phone ? decrypt(this.phone) : undefined,
    email: this.email ? decrypt(this.email) : undefined,
  };
};

userSchema.methods.comparePassword = async function (candidate: string) {
  return await bcrypt.compare(candidate, this.password);
};

export const UserModel: Model<IUser> = mongoose.model<IUser>('User', userSchema);