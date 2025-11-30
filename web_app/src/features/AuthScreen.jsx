import React, { useState, useRef } from "react";
import {
  Smartphone,
  Lock,
  User,
  User2,
  Image as ImageIcon,
  Loader2,
  Info,
  Triangle,
} from "lucide-react";
import { DayBackground, StarField } from "../components/ui/Backgrounds";
import { Levitating } from "../components/ui/Shared";

// --- MOCK GUEST USER (For Guest Mode) ---
export const MOCK_GUEST_USER = {
  uid: "guest-456",
  name: "Guest Explorer",
  username: "anonymous",
  email: null,
  isAnonymous: true,
  role: "Visitor",
};

const GoldLogo = ({ size = 60 }) => (
  <div
    className="relative flex items-center justify-center animate-pulse-slow"
    style={{ width: size, height: size }}
  >
    <Triangle
      size={size}
      className="text-[#D4A574] rotate-180 absolute inset-0 m-auto"
      strokeWidth={1.5}
    />
    <div className="w-3 h-3 bg-[#D4A574] rounded-full absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 shadow-[0_0_20px_#D4A574]"></div>
  </div>
);

export const AuthScreen = ({ onLogin }) => {
  // UI State
  const [step, setStep] = useState("input_phone"); // 'input_phone' | 'otp_verify' | 'profile_setup'
  
  // Data State
  const [contact, setContact] = useState("");
  const [otp, setOtp] = useState("");
  const [sessionId, setSessionId] = useState(null); // Stores backend session ID
  const [userId, setUserId] = useState(null);       // Stores backend User ID
  const [authToken, setAuthToken] = useState(null); // Stores JWT/Auth Token
  
  // Profile Setup State
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [profilePic, setProfilePic] = useState(null);

  // Status State
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const handleProfilePicClick = () => fileInputRef.current.click();

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) setProfilePic(URL.createObjectURL(file));
  };

  // --- API HELPERS ---
  const requestOtp = async (contactValue) => {
    const response = await fetch(`${window.BASE_URL}/api/v1/auth/request-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contact_value: contactValue })
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.message || "Failed to send OTP");
    return data.data.session_id;
  };

  const verifyOtp = async (sessionId, otpCode) => {
    const response = await fetch(`${window.BASE_URL}/api/v1/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // FIXED: Changed 'otp' to 'otp_code' to match backend expectation
      body: JSON.stringify({ session_id: sessionId, otp_code: otpCode })
    });
    const data = await response.json();
    if (!data.success) {
      // If validation errors exist, show the first one
      if (data.errors && data.errors.length > 0) {
        throw new Error(data.errors[0].message);
      }
      throw new Error(data.message || "Invalid OTP");
    }
    return data.data; // Contains { is_new_user, auth_token, user_id }
  };

  // --- HANDLERS ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // STEP 1: REQUEST OTP
      if (step === "input_phone") {
        if (!contact) throw new Error("Please enter email or phone.");
        
        const sid = await requestOtp(contact);
        setSessionId(sid);
        setStep("otp_verify");
      } 
      // STEP 2: VERIFY OTP
      else if (step === "otp_verify") {
        if (otp.length !== 6) throw new Error("Please enter 6-digit OTP");

        const data = await verifyOtp(sessionId, otp);
        setAuthToken(data.auth_token);
        setUserId(data.user_id);

        if (data.is_new_user) {
          // New user -> Move to Profile Setup
          setStep("profile_setup");
        } else {
          // Existing user -> Login directly
          onLogin({
            uid: data.user_id,
            name: "User", 
            username: contact,
            role: "Member",
            token: data.auth_token
          });
        }
      } 
      // STEP 3: PROFILE SETUP (Client-side completion)
      else if (step === "profile_setup") {
        if (!name || !username) throw new Error("Details required");
        
        // Finalize login with collected profile data
        onLogin({
          uid: userId,
          name: name,
          username: username,
          email: contact.includes('@') ? contact : null,
          phone: !contact.includes('@') ? contact : null,
          profilePic: profilePic,
          role: "Member",
          token: authToken
        });
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Action failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = async () => {
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 800));
    onLogin(MOCK_GUEST_USER);
    setLoading(false);
  };

  return (
    <div className="w-full h-screen flex overflow-hidden bg-[#2D3E5F]">
      {/* LEFT SIDE (Hero) */}
      <div className="hidden lg:flex w-1/2 relative items-center justify-center bg-[#1E293B] overflow-hidden">
        <DayBackground />
        <div className="relative z-10 text-center p-12">
          <Levitating>
            <div className="mb-8 inline-flex items-center justify-center p-4 rounded-full bg-white/5 border border-[#D4A574]/30 backdrop-blur-md">
              <GoldLogo size={120} />
            </div>
          </Levitating>
          <h1 className="text-5xl font-serif font-bold text-white mb-4 tracking-wide">
            ANANTAARAA
          </h1>
          <div className="h-1 w-32 bg-gradient-to-r from-transparent via-[#D4A574] to-transparent mx-auto mb-6"></div>
          <p className="text-lg text-white/60 font-light max-w-md mx-auto leading-relaxed">
            Unlock Bharat's Astronomical Heritage with Modern Technology.
          </p>
        </div>
      </div>

      {/* RIGHT SIDE (Form) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
        <div className="lg:hidden absolute inset-0 pointer-events-none">
          <StarField />
        </div>
        <div className="w-full max-w-md animate-slide-up relative z-10">
          
          {/* Mobile Header */}
          <div className="mb-8 lg:hidden text-center">
            <GoldLogo size={60} />
            <h2 className="text-2xl font-serif font-bold text-[#D4A574] mt-4">
              ANANTAARAA
            </h2>
          </div>

          <div className="bg-[#1E293B]/90 border border-white/10 backdrop-blur-xl rounded-3xl p-8 shadow-2xl">
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">
                  {step === 'profile_setup' ? "Complete Profile" : "Welcome"}
                </h2>
                <p className="text-sm text-white/50">
                  {step === "input_phone"
                    ? "Enter mobile or email to continue"
                    : step === "otp_verify"
                    ? "Enter the OTP sent to you"
                    : "Tell us a bit about yourself"}
                </p>
              </div>
              {/* Step Indicators */}
              <div className="flex gap-1">
                <div className={`w-2 h-2 rounded-full ${step === "input_phone" ? "bg-[#D4A574]" : "bg-white/20"}`}></div>
                <div className={`w-2 h-2 rounded-full ${step === "otp_verify" ? "bg-[#D4A574]" : "bg-white/20"}`}></div>
                {step === "profile_setup" && <div className="w-2 h-2 rounded-full bg-[#D4A574]"></div>}
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {step === "input_phone" && (
                <div className="group animate-fade-in">
                  <label className="text-xs font-bold text-[#D4A574] uppercase tracking-widest mb-2 block">
                    Email or Phone (+91...)
                  </label>
                  <div className="relative">
                    <Smartphone size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/50 group-hover:text-[#D4A574] transition-colors" />
                    <input
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="+91 9876543210"
                      className="w-full p-4 pl-12 rounded-xl bg-[#0F172A] text-white placeholder-white/30 border border-white/10 focus:border-[#D4A574] focus:ring-1 focus:ring-[#D4A574] outline-none transition-all"
                    />
                  </div>
                </div>
              )}

              {step === "otp_verify" && (
                <div className="group animate-fade-in">
                  <label className="text-xs font-bold text-[#D4A574] uppercase tracking-widest mb-2 block">
                    6-Digit Code
                  </label>
                  <div className="relative">
                    <Lock size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/50 group-hover:text-[#D4A574] transition-colors" />
                    <input
                      type="number"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.slice(0, 6))}
                      placeholder="------"
                      className="w-full p-4 pl-12 rounded-xl bg-[#0F172A] text-white placeholder-white/30 border border-white/10 focus:border-[#D4A574] focus:ring-1 focus:ring-[#D4A574] outline-none transition-all text-center tracking-[0.5em] font-mono text-lg"
                    />
                  </div>
                </div>
              )}

              {step === "profile_setup" && (
                <div className="space-y-5 animate-fade-in">
                  <div className="flex justify-center">
                    <div onClick={handleProfilePicClick} className="w-24 h-24 rounded-full bg-[#0F172A] border-2 border-dashed border-[#D4A574]/50 flex items-center justify-center cursor-pointer hover:bg-[#3D4E6F] hover:border-[#D4A574] transition-all group overflow-hidden">
                      <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" style={{ display: "none" }} />
                      {profilePic ? (
                        <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon size={28} className="text-white/30 group-hover:text-[#D4A574]" />
                      )}
                    </div>
                  </div>
                  <div className="relative">
                    <User2 size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/50" />
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="w-full p-4 pl-12 rounded-xl bg-[#0F172A] text-white placeholder-white/30 border border-white/10 focus:border-[#D4A574] outline-none" />
                  </div>
                  <div className="relative">
                    <User size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/50" />
                    <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="@username" className="w-full p-4 pl-12 rounded-xl bg-[#0F172A] text-white placeholder-white/30 border border-white/10 focus:border-[#D4A574] outline-none" />
                  </div>
                </div>
              )}

              {error && (
                <p className="text-red-400 text-xs bg-red-900/20 p-3 rounded-lg border border-red-500/30 flex items-center gap-2">
                  <Info size={14} /> {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className={`w-full p-4 rounded-xl text-[#2D3E5F] font-bold text-sm tracking-widest transition-all active:scale-95 shadow-lg hover:shadow-[#D4A574]/20 ${
                  loading ? "bg-gray-500 cursor-not-allowed" : "bg-[#D4A574] hover:bg-[#E5B685]"
                }`}
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 size={18} className="animate-spin" /> PROCESSING...
                  </div>
                ) : step === "input_phone" ? (
                  "GET OTP"
                ) : step === "otp_verify" ? (
                  "VERIFY"
                ) : (
                  "FINISH SETUP"
                )}
              </button>
            </form>

            {step === "input_phone" && (
              <div className="mt-6">
                <div className="flex items-center w-full mb-6">
                  <div className="flex-1 h-px bg-white/10"></div>
                  <span className="px-3 text-white/30 text-[10px] uppercase tracking-wider">
                    Or continue with
                  </span>
                  <div className="flex-1 h-px bg-white/10"></div>
                </div>

                <button
                  onClick={handleGuestLogin}
                  disabled={loading}
                  className="w-full p-4 rounded-xl border border-white/10 bg-white/5 text-white text-sm font-bold tracking-widest transition-all active:scale-95 hover:bg-white/10 hover:border-white/30 flex items-center justify-center gap-3"
                >
                  {loading ? (
                    <Loader2 size={16} className="animate-spin" />
                  ) : (
                    <>
                      <User size={18} /> GUEST MODE
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};