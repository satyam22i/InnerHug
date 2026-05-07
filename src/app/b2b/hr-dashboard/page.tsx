"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Users, Activity, TrendingUp, AlertTriangle, LogOut, Upload, Loader2, Download } from "lucide-react";

export default function HRDashboard() {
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
      const res = await fetch("/api/b2b/dashboard/hr");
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
      setUploadMsg(`Successfully generated ${json.processed} anonymous invite links.`);
    } catch (err: any) {
      setUploadMsg(`Error: ${err.message}`);
    } finally {
      setUploading(false);
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-teal-500" /></div>;
  if (error) return <div className="min-h-screen flex items-center justify-center text-red-500">{error}</div>;

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-teal-100 rounded-lg flex items-center justify-center text-teal-600">
              <Activity className="w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold">HR Wellness Portal</h1>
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
            <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Users className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-gray-500">Active Employees</p>
              <h2 className="text-2xl font-bold text-gray-900">{data.usageStats.activeEmployees} / {data.usageStats.totalEmployees}</h2>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className="p-3 bg-teal-50 text-teal-600 rounded-xl"><Activity className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-gray-500">Sessions This Week</p>
              <h2 className="text-2xl font-bold text-gray-900">{data.usageStats.sessionsPerWeek}</h2>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center space-x-4">
            <div className="p-3 bg-red-50 text-red-600 rounded-xl"><AlertTriangle className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-medium text-gray-500">High Burnout Risk</p>
              <h2 className="text-2xl font-bold text-gray-900">{data.burnoutRisk.high}%</h2>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Chart */}
          <div className="lg:col-span-2 bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold flex items-center space-x-2">
                <TrendingUp className="w-5 h-5 text-gray-400" />
                <span>Team Mood Trend (Anonymized)</span>
              </h3>
              <button className="text-sm font-medium text-teal-600 hover:bg-teal-50 px-3 py-1.5 rounded-lg flex items-center space-x-1 transition-colors">
                <Download className="w-4 h-4" />
                <span>PDF Report</span>
              </button>
            </div>
            
            <div className="h-64 flex items-end justify-around pb-4 border-b border-gray-100 relative">
              {data.moodTrend.map((t: any, i: number) => (
                <div key={i} className="flex flex-col items-center w-1/5 group">
                  <div className="text-sm font-bold text-gray-400 mb-2 opacity-0 group-hover:opacity-100 transition-opacity">{t.score}/10</div>
                  <div 
                    className="w-full max-w-[3rem] bg-gradient-to-t from-teal-500 to-emerald-400 rounded-t-xl transition-all duration-500 hover:opacity-80" 
                    style={{ height: `${(t.score / 10) * 100}%` }}
                  />
                  <span className="mt-4 text-sm font-medium text-gray-500">{t.week}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Side Panel */}
          <div className="space-y-6">
            {/* Burnout Risk */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
              <h3 className="text-lg font-bold mb-4">Burnout Indicator</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm font-medium mb-1">
                    <span className="text-green-600">Low Risk (Green)</span>
                    <span>{data.burnoutRisk.low}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: `${data.burnoutRisk.low}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm font-medium mb-1">
                    <span className="text-yellow-600">Moderate Risk (Yellow)</span>
                    <span>{data.burnoutRisk.medium}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="bg-yellow-500 h-2 rounded-full" style={{ width: `${data.burnoutRisk.medium}%` }}></div>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm font-medium mb-1">
                    <span className="text-red-600">High Risk (Red)</span>
                    <span>{data.burnoutRisk.high}%</span>
                  </div>
                  <div className="w-full bg-gray-100 rounded-full h-2">
                    <div className="bg-red-500 h-2 rounded-full" style={{ width: `${data.burnoutRisk.high}%` }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Invite */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 text-center">
              <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl mx-auto flex items-center justify-center mb-4">
                <Upload className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold mb-2">Invite Employees</h3>
              <p className="text-sm text-gray-500 mb-6">Upload a CSV of emails to securely invite your team.</p>
              
              <label className="cursor-pointer bg-gray-900 text-white px-4 py-2.5 rounded-xl font-medium hover:bg-gray-800 transition-colors inline-block w-full">
                {uploading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Select CSV File"}
                <input type="file" accept=".csv" className="hidden" onChange={handleFileUpload} disabled={uploading} />
              </label>
              {uploadMsg && <p className="mt-4 text-xs font-medium text-teal-600 bg-teal-50 p-2 rounded-lg">{uploadMsg}</p>}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
