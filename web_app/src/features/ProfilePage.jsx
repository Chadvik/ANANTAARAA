import React from "react";
import { useAuth } from "../context/AuthContext";
import { Header } from "../components/layout/Header";
import { SpotlightCard } from "../components/ui/Shared";
import {
  User,
  Phone,
  Mail,
  Calendar,
  Hash,
  Shield,
  Database,
} from "lucide-react";

export const ProfilePage = () => {
  const { user } = useAuth();

  if (!user)
    return (
      <div className="text-white p-10 flex items-center justify-center min-h-screen">
        <p>Please log in to view profile.</p>
      </div>
    );

  const DetailRow = ({ icon: Icon, label, value, mono = false }) => (
    <div className="flex items-center justify-between p-4 border-b border-white/5 last:border-0 hover:bg-white/5 transition-colors rounded-lg group">
      <div className="flex items-center gap-3 text-white/60 group-hover:text-[#D4A574] transition-colors">
        <Icon size={18} />
        <span className="text-sm">{label}</span>
      </div>
      <span
        className={`text-white text-sm font-medium ${
          mono ? "font-mono tracking-wide" : "font-sans"
        }`}
      >
        {value || "Not Set"}
      </span>
    </div>
  );

  return (
    <div className="min-h-screen text-white relative z-10 pb-20">
      <Header
        title="User Profile"
        subtitle="Account Information"
        actions={
          <div className="text-xs font-bold text-[#D4A574] uppercase tracking-widest border border-[#D4A574] px-3 py-1 rounded-full">
            {user.role}
          </div>
        }
      />

      <div className="max-w-4xl mx-auto p-8 animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Left: Avatar Card */}
          <div className="col-span-1">
            <SpotlightCard className="p-6 flex flex-col items-center text-center h-full bg-[#1E293B]/80 backdrop-blur-md">
              <div className="w-32 h-32 rounded-full border-4 border-[#D4A574]/20 p-1 mb-6 relative group">
                <div className="w-full h-full rounded-full overflow-hidden bg-[#0F172A] flex items-center justify-center">
                  {user.profilePic ? (
                    <img
                      src={user.profilePic}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User size={48} className="text-white/20" />
                  )}
                </div>
              </div>
              <h2 className="text-2xl font-serif font-bold text-white mb-1">
                {user.name}
              </h2>
              <p className="text-[#D4A574] text-sm mb-4">@{user.username}</p>

              <div className="w-full border-t border-white/10 pt-4 mt-auto text-left">
                <div className="flex items-center gap-2 mb-2 text-white/40 text-xs uppercase tracking-widest font-bold">
                  <Database size={12} /> Database ID
                </div>
                <div className="font-mono text-[10px] text-[#06B6D4] bg-black/30 p-2 rounded break-all border border-white/5">
                  {user.uid}
                </div>
              </div>
            </SpotlightCard>
          </div>

          {/* Right: Details */}
          <div className="col-span-1 md:col-span-2 space-y-6">
            <SpotlightCard className="p-0 bg-[#1E293B]/60 backdrop-blur-md overflow-hidden">
              <div className="bg-white/5 p-4 border-b border-white/10">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Shield size={18} className="text-[#06B6D4]" /> Personal
                  Details
                </h3>
              </div>
              <div className="p-2">
                <DetailRow icon={User} label="Full Name" value={user.name} />
                <DetailRow
                  icon={Hash}
                  label="Username"
                  value={user.username}
                  mono
                />
                <DetailRow
                  icon={Phone}
                  label="Phone Number"
                  value={user.phone}
                  mono
                />
                <DetailRow icon={Mail} label="Email" value={user.email} />
                <DetailRow icon={Calendar} label="Role" value={user.role} />
              </div>
            </SpotlightCard>

            {/* Stats / Activity Placeholder */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#1E293B]/40 border border-white/10 rounded-xl p-4">
                <p className="text-xs text-white/40 uppercase font-bold">
                  Community Posts
                </p>
                <p className="text-2xl font-bold text-white mt-1">0</p>
              </div>
              <div className="bg-[#1E293B]/40 border border-white/10 rounded-xl p-4">
                <p className="text-xs text-white/40 uppercase font-bold">
                  Simulations Run
                </p>
                <p className="text-2xl font-bold text-white mt-1">0</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
