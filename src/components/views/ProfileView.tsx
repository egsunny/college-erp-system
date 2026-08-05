import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Award,
  BookOpen,
  ShieldCheck,
  Edit2,
  Check,
  QrCode,
  Download,
  Building,
  Heart,
  Users,
} from 'lucide-react';

export const ProfileView: React.FC = () => {
  const { student, updateStudent } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    rollNo: student.rollNo,
    phone: student.phone,
    address: student.address,
    guardianPhone: student.guardianPhone,
    photoUrl: student.photoUrl,
  });

  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateStudent(formData);
    setSaved(true);
    setIsEditing(false);
    setTimeout(() => setSaved(false), 2000);
  };

  const handlePrintIdCard = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Title */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <User className="w-7 h-7 text-blue-600" />
            Student Profile & ID Credentials
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Official academic record secured via IBM Cloud App ID
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsEditing(!isEditing)}
            className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold transition flex items-center gap-2 border border-slate-300 dark:border-slate-700"
          >
            <Edit2 className="w-4 h-4" />
            <span>{isEditing ? 'Cancel Edit' : 'Edit Profile'}</span>
          </button>
          <button
            onClick={handlePrintIdCard}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-600/30 transition flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Print Digital ID Card</span>
          </button>
        </div>
      </div>

      {saved && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs font-semibold flex items-center gap-2 border border-emerald-200">
          <Check className="w-4 h-4 text-emerald-500" />
          Profile contact details updated successfully!
        </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Student Digital ID Card */}
        <div className="lg:col-span-1">
          <div className="p-6 rounded-2xl bg-gradient-to-b from-blue-900 via-indigo-900 to-slate-900 text-white shadow-xl border border-blue-800/60 relative overflow-hidden space-y-6">
            <div className="flex items-center justify-between border-b border-blue-700/50 pb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-xs">
                  IBM
                </div>
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-blue-200">
                    College ERP ID
                  </h3>
                  <p className="text-[10px] text-blue-300/80">Spring Term 2026</p>
                </div>
              </div>
              <ShieldCheck className="w-6 h-6 text-emerald-400" />
            </div>

            <div className="text-center space-y-3">
              <img
                src={student.photoUrl}
                alt={student.name}
                className="w-28 h-28 mx-auto rounded-2xl object-cover ring-4 ring-blue-500/40 shadow-2xl"
              />
              <div>
                <h2 className="text-xl font-bold text-white">{student.name}</h2>
                <p className="text-xs text-blue-300 font-mono font-semibold mt-0.5">
                  Roll No: {student.rollNo}
                </p>
                <span className="inline-block mt-2 px-3 py-1 bg-blue-500/20 text-blue-200 rounded-full text-[11px] font-semibold border border-blue-400/30">
                  {student.branch}
                </span>
              </div>
            </div>

            <div className="space-y-2 text-xs pt-2 border-t border-blue-800/50">
              <div className="flex justify-between text-blue-200">
                <span>Semester:</span>
                <span className="font-bold text-white">{student.semester}</span>
              </div>
              <div className="flex justify-between text-blue-200">
                <span>Batch:</span>
                <span className="font-bold text-white">{student.batch}</span>
              </div>
              <div className="flex justify-between text-blue-200">
                <span>Blood Group:</span>
                <span className="font-bold text-white">{student.bloodGroup}</span>
              </div>
            </div>

            {/* Simulated QR Code for ID card */}
            <div className="p-3 bg-white rounded-xl text-slate-900 flex items-center justify-between">
              <div className="text-[10px] space-y-0.5">
                <p className="font-bold text-blue-900">VERIFIED STUDENT ID</p>
                <p className="text-slate-500">IBM App ID Token Secured</p>
              </div>
              <QrCode className="w-10 h-10 text-slate-800" />
            </div>
          </div>
        </div>

        {/* Right Column: Detailed Info Form & Tables */}
        <div className="lg:col-span-2 space-y-6">
          {isEditing ? (
            <form
              onSubmit={handleSave}
              className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-4"
            >
              <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
                Edit Student Profile
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Roll Number
                  </label>
                  <input
                    type="text"
                    value={formData.rollNo}
                    onChange={(e) => setFormData({ ...formData, rollNo: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                    placeholder="e.g., 24102329"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Student Phone
                  </label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Guardian Phone
                  </label>
                  <input
                    type="text"
                    value={formData.guardianPhone}
                    onChange={(e) => setFormData({ ...formData, guardianPhone: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Residential Address
                  </label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
                    required
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Student Photo URL
                  </label>
                  <input
                    type="url"
                    value={formData.photoUrl}
                    onChange={(e) => setFormData({ ...formData, photoUrl: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 font-mono text-xs"
                    required
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-xs font-semibold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold shadow-md shadow-blue-500/20"
                >
                  Save Changes
                </button>
              </div>
            </form>
          ) : (
            <div className="p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs space-y-6">
              {/* Personal Information */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-600" />
                  Personal Information
                </h3>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <span className="text-slate-400 block mb-1">Full Name</span>
                    <span className="font-bold text-slate-900 dark:text-white">{student.name}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <span className="text-slate-400 block mb-1">Date of Birth</span>
                    <span className="font-bold text-slate-900 dark:text-white">{student.dob}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <span className="text-slate-400 block mb-1">Gender</span>
                    <span className="font-bold text-slate-900 dark:text-white">{student.gender}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <span className="text-slate-400 block mb-1">Blood Group</span>
                    <span className="font-bold text-slate-900 dark:text-white">{student.bloodGroup}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 sm:col-span-2">
                    <span className="text-slate-400 block mb-1">Address</span>
                    <span className="font-bold text-slate-900 dark:text-white">{student.address}</span>
                  </div>
                </div>
              </div>

              {/* Contact & Guardian */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
                  <Users className="w-4 h-4 text-indigo-600" />
                  Contact & Guardian Details
                </h3>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <span className="text-slate-400 block mb-1">Email Address</span>
                    <span className="font-bold text-slate-900 dark:text-white">{student.email}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <span className="text-slate-400 block mb-1">Mobile Number</span>
                    <span className="font-bold text-slate-900 dark:text-white">{student.phone}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <span className="text-slate-400 block mb-1">Guardian Name</span>
                    <span className="font-bold text-slate-900 dark:text-white">{student.guardianName}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                    <span className="text-slate-400 block mb-1">Guardian Phone</span>
                    <span className="font-bold text-slate-900 dark:text-white">{student.guardianPhone}</span>
                  </div>
                </div>
              </div>

              {/* Academic Overview */}
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 flex items-center gap-2">
                  <Award className="w-4 h-4 text-emerald-600" />
                  Academic Standing
                </h3>
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
                  <div className="p-3 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/40">
                    <div className="text-lg font-bold text-blue-600 dark:text-blue-400">{student.cgpa}</div>
                    <div className="text-slate-500 text-[11px]">Cumulative CGPA</div>
                  </div>
                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-100 dark:border-emerald-900/40">
                    <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{student.attendancePercentage}%</div>
                    <div className="text-slate-500 text-[11px]">Overall Attendance</div>
                  </div>
                  <div className="p-3 rounded-xl bg-purple-50 dark:bg-purple-950/40 border border-purple-100 dark:border-purple-900/40">
                    <div className="text-lg font-bold text-purple-600 dark:text-purple-400">{student.totalCredits}</div>
                    <div className="text-slate-500 text-[11px]">Credits Earned</div>
                  </div>
                  <div className="p-3 rounded-xl bg-violet-50 dark:bg-violet-950/40 border border-violet-100 dark:border-violet-900/40">
                    <div className="text-lg font-bold text-violet-600 dark:text-violet-400">{student.feeStatus}</div>
                    <div className="text-slate-500 text-[11px]">Fee Status</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
