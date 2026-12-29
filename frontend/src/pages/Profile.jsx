import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import { getProfile, updateProfile } from "../services/api";
import { FaUserCircle, FaSave } from "react-icons/fa";

function Profile() {
  const email = localStorage.getItem("email");

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    age: "",
    gender: "",
    height: "",
    weight: "",
    blood_group: "",
  });

  useEffect(() => {
    async function loadProfile() {
      try {
        const res = await getProfile(email);
        setProfile(res.data);
      } catch (err) {
        console.log(err);
      }
    }

    if (email) loadProfile();
  }, [email]);

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value,
    });
  };

  const saveProfile = async () => {
    try {
      await updateProfile(email, profile);
      alert("Profile Updated Successfully");
    } catch (err) {
      console.log(err);
      alert("Update Failed");
    }
  };

  const inputClasses =
    "w-full bg-white/[0.04] border border-white/10 rounded-lg p-3 mt-2 text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-cyan-400/50 focus:bg-white/[0.06] transition";

  return (
    <div className="flex bg-[#0A0A0F] min-h-screen">
      <Sidebar />

      <div className="flex-1 min-w-0 p-8 text-white">
        <h1 className="text-3xl font-bold mb-8">My Profile</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Card */}
          <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-8 flex flex-col items-center">
            <FaUserCircle className="text-8xl text-cyan-300" />

            <h2 className="text-2xl font-bold mt-4">{profile.name || "User"}</h2>

            <p className="text-white/40 text-sm">{profile.email}</p>

            <div className="mt-8 w-full space-y-4">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-white/50">Age</span>
                <span>{profile.age || "--"}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="font-medium text-white/50">Gender</span>
                <span>{profile.gender || "--"}</span>
              </div>

              <div className="flex justify-between text-sm">
                <span className="font-medium text-white/50">Blood Group</span>
                <span>{profile.blood_group || "--"}</span>
              </div>
            </div>
          </div>

          {/* Right Card */}
          <div className="lg:col-span-2 bg-white/[0.03] border border-white/10 rounded-2xl p-8">
            <h2 className="text-2xl font-bold mb-6">Personal Information</h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="text-sm font-medium text-white/50">Full Name</label>
                <input
                  name="name"
                  value={profile.name || ""}
                  onChange={handleChange}
                  className={inputClasses}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-white/50">Email</label>
                <input
                  value={profile.email || ""}
                  disabled
                  className={`${inputClasses} opacity-50 cursor-not-allowed`}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-white/50">Age</label>
                <input
                  name="age"
                  value={profile.age || ""}
                  onChange={handleChange}
                  className={inputClasses}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-white/50">Gender</label>
                <select
                  name="gender"
                  value={profile.gender || ""}
                  onChange={handleChange}
                  className={inputClasses}
                >
                  <option className="bg-[#0A0A0F]" value="">Select</option>
                  <option className="bg-[#0A0A0F]">Male</option>
                  <option className="bg-[#0A0A0F]">Female</option>
                  <option className="bg-[#0A0A0F]">Other</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium text-white/50">Height (cm)</label>
                <input
                  name="height"
                  value={profile.height || ""}
                  onChange={handleChange}
                  className={inputClasses}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-white/50">Weight (kg)</label>
                <input
                  name="weight"
                  value={profile.weight || ""}
                  onChange={handleChange}
                  className={inputClasses}
                />
              </div>

              <div>
                <label className="text-sm font-medium text-white/50">Blood Group</label>
                <select
                  name="blood_group"
                  value={profile.blood_group || ""}
                  onChange={handleChange}
                  className={inputClasses}
                >
                  <option className="bg-[#0A0A0F]" value="">Select</option>
                  {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                    <option key={bg} className="bg-[#0A0A0F]">
                      {bg}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={saveProfile}
              className="mt-8 bg-gradient-to-r from-cyan-400 to-purple-500 text-black font-medium px-8 py-3 rounded-xl flex items-center gap-3 hover:opacity-90 transition"
            >
              <FaSave />
              Save Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;