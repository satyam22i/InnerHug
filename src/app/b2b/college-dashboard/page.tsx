"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, Activity, TrendingUp, AlertTriangle, LogOut, Upload, Loader2, Bell } from "lucide-react";

export default function CollegeDashboard() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const res = await fetch("/api/b2b/dashboard/college");
      if (res.status === 401 || res.status === 403) {
        router.push("/b2b/login");
        return;
      }
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setData(json);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/b2b/auth", { method: "DELETE" });
    router.push("/b2b/login");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setUploading(true);
    setUploadMsg("");
    
    const formData = new FormData();
    formData.append("file", e.target.files[0]);

    try {
      const res = await fetch("/api/b2b/upload-csv", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setUploadMsg(`Successfully generated ${json.processed} anonymous signup links.`);
    } catch (err: any) {
      setUploadMsg(`Error: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-500" /></div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-500">{error}</div>;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600">
              <GraduationCap className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold">College Counselor Portal</h1>
          </div>
          <button onClick={handleLogout} className="text-gray-500 hover:text-gray-900 flex items-center space-x-2 text-sm font-medium">
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Top Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><GraduationCap className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-gray-500">Onboarded Students</p>
              <h2 className="text-2xl font-bold text-gray-900">{data.onboardingStats.registeredStudents} / {data.onboardingStats.totalStudents}</h2>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className={`p-3 rounded-xl ${data.heatmap.examSeason ? 'bg-orange-50 text-orange-600' : 'bg-green-50 text-green-600'}`}>
              <Activity className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Usage Heatmap Phase</p>
              <h2 className="text-2xl font-bold text-gray-900">{data.heatmap.examSeason ? 'Exam Season Peak' : 'Normal Usage'}</h2>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className="p-3 bg-red-50 text-red-600 rounded-xl"><Bell className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-gray-500">Distress Alerts (Auto)</p>
              <h2 className="text-2xl font-bold text-red-600">{data.heatmap.highDistressAlerts} Active</h2>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Chart */}
          <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-gray-400" />
                <span>Stress Levels by Department</span>
              </h3>
            </div>
            
            <div className="h-64 flex items-end justify-around pb-4 border-b border-gray-100 relative">
              {data.stressByDepartment.map((dept: any, i: number) => (
                <div key={i} className="flex flex-col items-center w-1/4 group">
                  <div className="text-sm font-bold text-gray-400 mb-2 opacity-0 group-hover:opacity-100 transition-opacity">{dept.stressLevel}/10</div>
                  <div 
                    className="w-full max-w-[3rem] bg-gradient-to-t from-indigo-500 to-purple-400 rounded-t-xl transition-all duration-500 hover:opacity-80" 
                    style={{ height: `${(dept.stressLevel / 10) * 100}%` }}
                  />
                  <span className="mt-4 text-xs font-medium text-gray-500 text-center px-2">{dept.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Side Panel */}
          <div className="space-y-6">
            {/* Invite */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 text-center">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl mx-auto flex items-center justify-center mb-4">
                <Upload className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold mb-2">Invite Students</h3>
              <p className="text-sm text-gray-500 mb-6">Upload a CSV of roll numbers or emails.</p>
              
              <label className="cursor-pointer bg-gray-900 text-white px-4 py-2.5 rounded-xl font-medium hover:bg-gray-800 transition-colors inline-block w-full">
                {uploading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Select CSV File"}
                <input type="file" accept=".csv" className="hidden" onChange={handleFileUpload} disabled={uploading} />
              </label>
              {uploadMsg && <p className="mt-4 text-xs font-medium text-indigo-600 bg-indigo-50 p-2 rounded-lg">{uploadMsg}</p>}
            </div>

            {/* Counsel Alerts Info */}
            <div className="bg-red-50 p-6 rounded-3xl border border-red-100">
               <div className="flex items-center space-x-2 text-red-800 font-bold mb-2">
                 <AlertTriangle className="w-5 h-5" />
                 <h3>Counselor Alert System Active</h3>
               </div>
               <p className="text-sm text-red-600 leading-relaxed">
                 The system is monitoring aggregate distress signals. If high distress is detected among students, you will be automatically notified here. Individual identities remain protected.
               </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
