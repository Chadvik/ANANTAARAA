import React, { useState, useRef, useEffect } from "react";
import {
  Smartphone,
  Lock,
  User,
  User2,
  Image as ImageIcon,
  Loader2,
  Info,
  Triangle,
  ArrowRight,
  ShieldCheck, // New Icon for Staff
  KeyRound      // New Icon for Password
} from "lucide-react";
import { DayBackground, StarField } from "../components/ui/Backgrounds";
import { Levitating } from "../components/ui/Shared";
import { clearSession } from "../utils/sessionStorage";
import { useNavigate } from "react-router-dom";

// Helper to get Base URL
const getBaseUrl = () => {
  return import.meta.env.VITE_API_URL 
      ? import.meta.env.VITE_API_URL 
      : "http://localhost:7000";
};
console.log("Backend URL:", getBaseUrl());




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
  const navigate = useNavigate();

  // UI State
  // 'input_phone' | 'otp_verify' | 'profile_setup' | 'staff_login'
  const [step, setStep] = useState("input_phone"); 

  // Data State
  const [contact, setContact] = useState("");
  const [otp, setOtp] = useState("");
  const [sessionId, setSessionId] = useState(null);

  // Staff Login State
  const [staffId, setStaffId] = useState("");
  const [staffPassword, setStaffPassword] = useState("");

  // Temp Storage for transition
  const [tempUserId, setTempUserId] = useState(null);
  const [tempToken, setTempToken] = useState(null);

  // Profile Setup State
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [profilePic, setProfilePic] = useState(null);
  const [profilePicFile, setProfilePicFile] = useState(null);

  // Status State
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  // Clear previous session on mount
  useEffect(() => {
    clearSession();
  }, []);

  const handleProfilePicClick = () => fileInputRef.current.click();

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setProfilePic(URL.createObjectURL(file));
      setProfilePicFile(file);
    }
  };

  // --- API ACTIONS ---

  const requestOtp = async (contactValue) => {
    const response = await fetch(`${getBaseUrl()}/api/v1/auth/request-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contact_value: contactValue.trim() }),
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.message || "Failed to send OTP");
    return data.data.session_id;
  };

  const verifyOtp = async (sessionId, otpCode) => {
    const response = await fetch(`${getBaseUrl()}/api/v1/auth/verify-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId, otp_code: otpCode.trim() }),
    });
    const data = await response.json();
    if (!data.success) {
      throw new Error(data.message || "Invalid OTP");
    }
    return data.data; 
  };

  const fetchFullProfile = async (userId, token) => {
    const response = await fetch(`${getBaseUrl()}/api/v1/users/${userId}`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const meResponse = await fetch(`${getBaseUrl()}/api/v1/users/me`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      const meData = await meResponse.json();
      return meData.data.user;
    }

    const data = await response.json();
    return data.data.user;
  };

  const completeProfileApi = async (
    token,
    sessionId,
    userId,
    name,
    username,
    file
  ) => {
    const payload = {
      session_id: sessionId,
      user_id: userId,
      name: name.trim(),
      username: username.trim(),
    };

    const response = await fetch(
      `${getBaseUrl()}/api/v1/auth/complete-profile`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      if (data.errors && Array.isArray(data.errors)) {
        throw new Error(data.errors.map((e) => e.msg || e.message).join(", "));
      }
      throw new Error(data.message || "Profile creation failed");
    }

    if (!data.success)
      throw new Error(data.message || "Failed to create profile");

    return data.data;
  };

  // NEW: Admin Login API Call
  const adminLoginApi = async (username, password) => {
    const response = await fetch(`${getBaseUrl()}/api/v1/auth/admin-login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password }),
    });
    const data = await response.json();
    if (!data.success) throw new Error(data.message || "Login failed");
    return data.data;
  };

  // --- FORM SUBMISSION ---

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // --- STAFF LOGIN FLOW (SECURE) ---
      if (step === "staff_login") {
        // Call the new secure backend endpoint
        const loginData = await adminLoginApi(staffId, staffPassword);
        
        const adminUser = {
          uid: loginData.user.id,
          name: loginData.user.name,
          username: loginData.user.username,
          role: loginData.user.role,
          phone: loginData.user.phone,
          token: loginData.token
        };
        
        onLogin(adminUser);
      }

      // --- REGULAR USER FLOW ---
      // 1. REQUEST OTP
      else if (step === "input_phone") {
        if (!contact || contact.length < 10)
          throw new Error("Enter valid phone number");
        const sid = await requestOtp(contact);
        setSessionId(sid);
        setStep("otp_verify");
      }

      // 2. VERIFY OTP
      else if (step === "otp_verify") {
        if (otp.length !== 6) throw new Error("Enter 6-digit OTP");

        const data = await verifyOtp(sessionId, otp);
        setTempToken(data.auth_token);
        setTempUserId(data.user_id); 

        if (data.is_new_user) {
          setStep("profile_setup");
        } else {
          const fullUserProfile = await fetchFullProfile(
            data.user_id,
            data.auth_token
          );

          const sessionUser = {
            uid: fullUserProfile._id,
            name: fullUserProfile.name,
            username: fullUserProfile.username,
            phone: fullUserProfile.phone,
            profilePic: fullUserProfile.profileImage,
            role: "Member",
            token: data.auth_token,
          };

          onLogin(sessionUser);
          // Navigation handled in App.jsx
        }
      }

      // 3. COMPLETE PROFILE
      else if (step === "profile_setup") {
        if (!name || !username)
          throw new Error("Name and Username are required");

        const profileData = await completeProfileApi(
          tempToken,
          sessionId,
          tempUserId,
          name,
          username,
          profilePicFile
        );

        const sessionUser = {
          uid: profileData.user_id || tempUserId,
          name: name,
          username: username,
          phone: contact,
          profilePic: profileData.profile_url || null,
          role: "Member",
          token: profileData.auth_token || tempToken,
        };

        onLogin(sessionUser);
        // Navigation handled in App.jsx
      }
    } catch (err) {
      console.error(err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // --- GUEST MODE ---
  const handleGuestLogin = () => {
    onLogin({
      uid: "guest-" + Date.now(),
      name: "Guest Explorer",
      username: "guest",
      role: "Visitor",
      isAnonymous: true,
    });
    // Navigation handled in App.jsx
  };

  return (
    <div className="w-full h-screen flex overflow-hidden bg-[#2D3E5F]">
      {/* Left Side (Visual) */}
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

      {/* Right Side (Form) */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 relative">
        <div className="lg:hidden absolute inset-0 pointer-events-none">
          <StarField />
        </div>

        <div className="w-full max-w-md animate-slide-up relative z-10">
          {/* Mobile Logo */}
          <div className="mb-8 lg:hidden text-center">
            <GoldLogo size={60} />
            <h2 className="text-2xl font-serif font-bold text-[#D4A574] mt-4">
              ANANTAARAA
            </h2>
          </div>

          <div className="bg-[#1E293B]/90 border border-white/10 backdrop-blur-xl rounded-3xl p-8 shadow-2xl">
            
            {/* Header Text */}
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-2xl font-bold text-white mb-1">
                  {step === "profile_setup" ? "Finalize Profile" 
                   : step === "staff_login" ? "Staff Access"
                   : "Welcome Back"}
                </h2>
                <p className="text-sm text-white/50">
                  {step === "input_phone" ? "Enter phone to login or signup"
                   : step === "otp_verify" ? "Verify your mobile number"
                   : step === "staff_login" ? "Authorized personnel only"
                   : "Tell the community who you are"}
                </p>
              </div>
              
              {/* Indicators / Back Button for Staff Mode */}
              {step === "staff_login" ? (
                 <button onClick={() => setStep("input_phone")} className="text-white/40 hover:text-white transition-colors text-xs font-bold uppercase tracking-wider">
                    Cancel
                 </button>
              ) : (
                <div className="flex gap-1">
                    <div className={`w-2 h-2 rounded-full ${step === "input_phone" ? "bg-[#D4A574]" : "bg-white/20"}`}></div>
                    <div className={`w-2 h-2 rounded-full ${step === "otp_verify" ? "bg-[#D4A574]" : "bg-white/20"}`}></div>
                    {step === "profile_setup" && <div className="w-2 h-2 rounded-full bg-[#D4A574]"></div>}
                </div>
              )}
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* --- STAFF LOGIN FORM --- */}
              {step === "staff_login" && (
                <div className="animate-fade-in space-y-4">
                    <div className="relative">
                        <User size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/50" />
                        <input
                            type="text"
                            value={staffId}
                            onChange={(e) => setStaffId(e.target.value)}
                            placeholder="Staff ID"
                            className="w-full p-4 pl-12 rounded-xl bg-[#0F172A] text-white placeholder-white/30 border border-white/10 focus:border-[#D4A574] outline-none"
                            autoFocus
                        />
                    </div>
                    <div className="relative">
                        <KeyRound size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/50" />
                        <input
                            type="password"
                            value={staffPassword}
                            onChange={(e) => setStaffPassword(e.target.value)}
                            placeholder="Password"
                            className="w-full p-4 pl-12 rounded-xl bg-[#0F172A] text-white placeholder-white/30 border border-white/10 focus:border-[#D4A574] outline-none"
                        />
                    </div>
                </div>
              )}

              {/* --- USER PHONE INPUT --- */}
              {step === "input_phone" && (
                <div className="group animate-fade-in">
                  <label className="text-xs font-bold text-[#D4A574] uppercase tracking-widest mb-2 block">
                    Mobile Number
                  </label>
                  <div className="relative">
                    <Smartphone
                      size={18}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/50 group-hover:text-[#D4A574] transition-colors"
                    />
                    <input
                      type="text"
                      value={contact}
                      onChange={(e) => setContact(e.target.value)}
                      placeholder="+91 9876543210"
                      className="w-full p-4 pl-12 rounded-xl bg-[#0F172A] text-white placeholder-white/30 border border-white/10 focus:border-[#D4A574] focus:ring-1 focus:ring-[#D4A574] outline-none transition-all"
                      autoFocus
                    />
                  </div>
                </div>
              )}

              {/* --- OTP VERIFY --- */}
              {step === "otp_verify" && (
                <div className="group animate-fade-in">
                  <label className="text-xs font-bold text-[#D4A574] uppercase tracking-widest mb-2 block">
                    One Time Password
                  </label>
                  <div className="relative">
                    <Lock
                      size={18}
                      className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/50 group-hover:text-[#D4A574] transition-colors"
                    />
                    <input
                      type="number"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value.slice(0, 6))}
                      placeholder="------"
                      className="w-full p-4 pl-12 rounded-xl bg-[#0F172A] text-white placeholder-white/30 border border-white/10 focus:border-[#D4A574] focus:ring-1 focus:ring-[#D4A574] outline-none transition-all text-center tracking-[0.5em] font-mono text-lg"
                      autoFocus
                    />
                  </div>
                  <div className="text-center mt-2">
                    <button
                      type="button"
                      onClick={() => setStep("input_phone")}
                      className="text-xs text-white/40 hover:text-white"
                    >
                      Change Phone Number
                    </button>
                  </div>
                </div>
              )}

              {/* --- PROFILE SETUP --- */}
              {step === "profile_setup" && (
                <div className="space-y-5 animate-fade-in">
                  <div className="flex justify-center">
                    <div
                      onClick={handleProfilePicClick}
                      className="w-24 h-24 rounded-full bg-[#0F172A] border-2 border-dashed border-[#D4A574]/50 flex items-center justify-center cursor-pointer hover:bg-[#3D4E6F] hover:border-[#D4A574] transition-all group overflow-hidden relative"
                    >
                      <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        accept="image/*"
                        style={{ display: "none" }}
                      />
                      {profilePic ? (
                        <img
                          src={profilePic}
                          alt="Profile"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex flex-col items-center gap-1">
                          <ImageIcon
                            size={24}
                            className="text-white/30 group-hover:text-[#D4A574]"
                          />
                          <span className="text-[8px] text-white/30 uppercase">
                            Upload
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="relative">
                    <User2 size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/50" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full Name"
                      className="w-full p-4 pl-12 rounded-xl bg-[#0F172A] text-white placeholder-white/30 border border-white/10 focus:border-[#D4A574] outline-none"
                    />
                  </div>

                  <div className="relative">
                    <User size={18} className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/50" />
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="@username"
                      className="w-full p-4 pl-12 rounded-xl bg-[#0F172A] text-white placeholder-white/30 border border-white/10 focus:border-[#D4A574] outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Errors */}
              {error && (
                <p className="text-red-400 text-xs bg-red-900/20 p-3 rounded-lg border border-red-500/30 flex items-center gap-2 animate-slide-up">
                  <Info size={14} /> {error}
                </p>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className={`w-full p-4 rounded-xl text-[#2D3E5F] font-bold text-sm tracking-widest transition-all active:scale-95 shadow-lg hover:shadow-[#D4A574]/20 ${
                  loading
                    ? "bg-gray-500 cursor-not-allowed"
                    : "bg-[#D4A574] hover:bg-[#E5B685]"
                }`}
              >
                {loading ? (
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 size={18} className="animate-spin" /> PROCESSING...
                  </div>
                ) : step === "input_phone" ? (
                  "GET OTP"
                ) : step === "otp_verify" ? (
                  "VERIFY & LOGIN"
                ) : step === "staff_login" ? (
                  "ACCESS DASHBOARD"
                ) : (
                  "COMPLETE SIGNUP"
                )}
              </button>
            </form>

            {/* Bottom Options */}
            {step === "input_phone" && (
              <div className="mt-6 border-t border-white/5 pt-4 text-center animate-fade-in space-y-3">
                <button
                  onClick={handleGuestLogin}
                  className="text-white/60 text-xs font-bold uppercase tracking-widest hover:text-white transition-colors flex items-center justify-center gap-2 w-full p-2 hover:bg-white/5 rounded-lg"
                >
                  Continue as Guest <ArrowRight size={14} />
                </button>
                
                <button
                    onClick={() => setStep("staff_login")}
                    className="text-[#D4A574]/70 text-[10px] font-bold uppercase tracking-widest hover:text-[#D4A574] transition-colors flex items-center justify-center gap-2 w-full"
                >
                    <ShieldCheck size={12} /> Login as Staff
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};