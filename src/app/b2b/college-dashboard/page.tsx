"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { GraduationCap, Activity, TrendingUp, AlertTriangle, LogOut, Upload, Loader2, Bell, Send, Users, Trash2 } from "lucide-react";

export default function CollegeDashboard() {
  const router = useRouter();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");
  const [employees, setEmployees] = useState<any[]>([]);
  const [singleEmail, setSingleEmail] = useState("");
  const [inviting, setInviting] = useState(false);

  useEffect(() => {
    fetchData();
    fetchEmployees();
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

  const fetchEmployees = async () => {
    try {
      const res = await fetch("/api/b2b/employees");
      const json = await res.json();
      if (res.ok && json.employees) {
        setEmployees(json.employees);
      }
    } catch (err) {
      console.error("Failed to fetch employees", err);
    }
  };

  const handleSingleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!singleEmail || !singleEmail.includes('@')) return;
    setInviting(true);
    setUploadMsg("");
    
    try {
      const res = await fetch("/api/b2b/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: singleEmail }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setUploadMsg(`Successfully sent invite to ${singleEmail}`);
      setSingleEmail("");
      fetchEmployees();
    } catch (err: any) {
      setUploadMsg(`Error: ${err.message}`);
    } finally {
      setInviting(false);
    }
  };

  const handleDeleteUser = async (email: string) => {
    if (!confirm(`Are you sure you want to revoke access and delete data for ${email}?`)) return;
    try {
      const res = await fetch("/api/b2b/employees", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (res.ok) fetchEmployees();
      else alert("Failed to delete user.");
    } catch (err) {
      console.error(err);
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
      fetchEmployees();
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
          <div className="flex items-center gap-3 group">
            {data?.org ? (
              <div className="flex items-center gap-3">
                {data.org.logoUrl ? (
                  <img src={data.org.logoUrl} alt={data.org.name} className="h-8 md:h-10 w-auto max-w-[120px] object-contain drop-shadow-md transition-transform duration-500 bg-white p-1.5 rounded-lg" />
                ) : (
                  <span className="text-xl font-bold text-gray-900 tracking-tight">{data.org.name}</span>
                )}
                <div className="flex flex-col justify-center border-l border-gray-300 pl-3">
                  <span className="text-[8px] md:text-[9px] uppercase tracking-widest text-gray-500 font-bold leading-tight">Partnered with</span>
                  <div className="flex items-center gap-1 mt-0.5">
                    <img src="/icon.png" alt="InnerHug" className="h-3 md:h-4 w-auto object-contain opacity-90" />
                    <span className="text-xs font-bold text-gray-900">InnerHug</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <h1 className="text-xl font-bold">College Counselor Portal</h1>
              </div>
            )}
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
              {data.stressByDepartment && data.stressByDepartment.length > 0 ? (
                data.stressByDepartment.map((dept: any, i: number) => (
                  <div key={i} className="flex flex-col items-center w-1/4 group">
                    <div className="text-sm font-bold text-gray-400 mb-2 opacity-0 group-hover:opacity-100 transition-opacity">{dept.stressLevel}/10</div>
                    <div 
                      className="w-full max-w-[3rem] bg-gradient-to-t from-indigo-500 to-purple-400 rounded-t-xl transition-all duration-500 hover:opacity-80" 
                      style={{ height: `${(dept.stressLevel / 10) * 100}%` }}
                    />
                    <span className="mt-4 text-xs font-medium text-gray-500 text-center px-2">{dept.name}</span>
                  </div>
                ))
              ) : (
                <div className="flex items-center justify-center w-full h-full text-gray-400 italic">
                  Nothing to show here yet. More data needed.
                </div>
              )}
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
              <p className="text-sm text-gray-500 mb-6">Invite students to join the wellness portal.</p>
              
              {/* Single Invite */}
              <form onSubmit={handleSingleInvite} className="mb-4">
                <div className="flex space-x-2">
                  <input 
                    type="email" 
                    required 
                    placeholder="student@college.edu" 
                    value={singleEmail}
                    onChange={(e) => setSingleEmail(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button 
                    type="submit" 
                    disabled={inviting || !singleEmail}
                    className="bg-indigo-600 text-white px-3 py-2 rounded-xl flex items-center justify-center hover:bg-indigo-700 transition-colors disabled:opacity-50"
                  >
                    {inviting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </button>
                </div>
              </form>

              <div className="flex items-center space-x-4 my-4">
                <div className="flex-1 h-px bg-gray-200"></div>
                <span className="text-xs text-gray-400 font-medium">OR CSV BULK</span>
                <div className="flex-1 h-px bg-gray-200"></div>
              </div>
              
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

        {/* Employee/Student List */}
        <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 mt-8">
          <h3 className="text-lg font-bold mb-6 flex items-center space-x-2">
            <Users className="w-5 h-5 text-gray-400" />
            <span>Student Directory</span>
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-xs text-gray-500 uppercase tracking-wider border-y border-gray-100">
                  <th className="px-6 py-4 font-semibold">Email</th>
                  <th className="px-6 py-4 font-semibold">Secret Code</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Registered Name</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {employees.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                      No students invited yet.
                    </td>
                  </tr>
                ) : (
                  employees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4 font-medium text-gray-900">{emp.email}</td>
                      <td className="px-6 py-4">
                        <span className="font-mono text-xs bg-gray-100 px-2 py-1 rounded text-gray-600 border border-gray-200">
                          {emp.secret_code}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {emp.is_used ? (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Onboarded
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                            Pending Invite
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-gray-600">
                        {emp.name || <span className="text-gray-400 italic">Not set</span>}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => handleDeleteUser(emp.email)}
                          className="text-red-400 hover:text-red-600 p-1.5 rounded-md hover:bg-red-50 transition-colors"
                          title="Revoke Access & Delete User"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
