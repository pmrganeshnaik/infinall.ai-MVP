'use client';

import { Edit2, MapPin, Calendar, Briefcase, Clock, Check, X, Upload, Mail } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

export default function UserProfile() {
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingBio, setIsEditingBio] = useState(false);
  const [isEditingLocation, setIsEditingLocation] = useState(false);
  const [isEditingCompany, setIsEditingCompany] = useState(false);
  const [userName, setUserName] = useState('');
  const [userBio, setUserBio] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userLocation, setUserLocation] = useState('');
  const [userCompany, setUserCompany] = useState('');
  const [joinedDate, setJoinedDate] = useState('');
  const [tempName, setTempName] = useState(userName);
  const [tempBio, setTempBio] = useState(userBio);
  const [tempLocation, setTempLocation] = useState(userLocation);
  const [tempCompany, setTempCompany] = useState(userCompany);
  const [profileImage, setProfileImage] = useState('https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop');
  const [loading, setLoading] = useState(true);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/user/profile');
      const data = await res.json();
      if (data.profile) {
        setUserName(data.profile.name || '');
        setUserBio(data.profile.bio || '');
        setUserEmail(data.profile.email || '');
        setUserLocation(data.profile.location || '');
        setUserCompany(data.profile.company || '');
        setProfileImage(data.profile.avatar_url || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop');
        setTempName(data.profile.name || '');
        setTempBio(data.profile.bio || '');
        setTempLocation(data.profile.location || '');
        setTempCompany(data.profile.company || '');
        if (data.profile.created_at) {
          const date = new Date(data.profile.created_at);
          setJoinedDate(date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }));
        }
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (updates: any) => {
    try {
      await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
    } catch (error) {
      console.error('Failed to update profile:', error);
    }
  };

  const handleSaveName = async () => {
    setUserName(tempName);
    setIsEditingName(false);
    await updateProfile({ name: tempName, bio: userBio, location: userLocation, company: userCompany });
  };

  const handleCancelName = () => {
    setTempName(userName);
    setIsEditingName(false);
  };

  const handleSaveBio = async () => {
    setUserBio(tempBio);
    setIsEditingBio(false);
    await updateProfile({ name: userName, bio: tempBio, location: userLocation, company: userCompany });
  };

  const handleCancelBio = () => {
    setTempBio(userBio);
    setIsEditingBio(false);
  };

  const handleSaveLocation = async () => {
    setUserLocation(tempLocation);
    setIsEditingLocation(false);
    await updateProfile({ name: userName, bio: userBio, location: tempLocation, company: userCompany });
  };

  const handleCancelLocation = () => {
    setTempLocation(userLocation);
    setIsEditingLocation(false);
  };

  const handleSaveCompany = async () => {
    setUserCompany(tempCompany);
    setIsEditingCompany(false);
    await updateProfile({ name: userName, bio: userBio, location: userLocation, company: tempCompany });
  };

  const handleCancelCompany = () => {
    setTempCompany(userCompany);
    setIsEditingCompany(false);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const promptHistory = [
    { id: 1, title: 'E-Commerce Store', description: 'Create a modern e-commerce website with product filtering and shopping cart functionality', timestamp: '2 days ago', status: 'complete', avatar: 'E', color: 'from-pink-500 to-purple-500' },
    { id: 2, title: 'Task Manager Pro', description: 'Build a task management app with drag and drop interface similar to Trello', timestamp: '1 day ago', status: 'complete', avatar: 'T', color: 'from-purple-500 to-indigo-500' },
    { id: 3, title: 'Weather Dashboard', description: 'Design a weather dashboard that shows current weather and 7 day forecast with animated icons', timestamp: '1 week ago', status: 'complete', avatar: 'W', color: 'from-pink-500 to-rose-500' },
    { id: 4, title: 'DevBlog Platform', description: 'Create a blog platform with markdown support and syntax highlighting for code blocks', timestamp: '2 weeks ago', status: 'complete', avatar: 'D', color: 'from-purple-500 to-pink-500' },
    { id: 5, title: 'ChatApp Live', description: 'Build a real-time chat application with user authentication and message history', timestamp: '2 weeks ago', status: 'complete', avatar: 'C', color: 'from-violet-500 to-purple-500' },
    { id: 6, title: 'Portfolio V2', description: 'Design a portfolio website with smooth animations and project showcase gallery', timestamp: '1 month ago', status: 'complete', avatar: 'P', color: 'from-fuchsia-500 to-pink-500' }
  ];

  if (loading) {
    return (
      <div className="h-screen bg-black text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400 mx-auto mb-4"></div>
          <p className="text-gray-400">Loading profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-black text-white overflow-hidden relative">
      <div className="absolute inset-0 overflow-hidden">
        <div className="stars"></div>
        <div className="stars2"></div>
        <div className="stars3"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 h-screen relative z-10">
        <div className="border-r border-gray-800 p-8 overflow-y-auto backdrop-blur-sm bg-black/20">
          <div className="max-w-2xl mx-auto">
            <div className="flex justify-between items-center mb-12">
              <button onClick={() => window.location.href = '/dashboard'} className="text-cyan-400 hover:text-cyan-300 transition-colors">← Back</button>
              <button className="px-6 py-2 bg-gray-800 hover:bg-gray-700 rounded-lg transition-colors">Logout</button>
            </div>

            <div className="text-center mb-8">
              <div className="relative inline-block mb-6">
                <img src={profileImage} alt="Profile" className="w-32 h-32 rounded-full object-cover border-4 border-gray-700" />
                <button onClick={() => fileInputRef.current?.click()} className="absolute bottom-0 right-0 bg-cyan-500 hover:bg-cyan-600 text-white p-2 rounded-full transition-colors shadow-lg" title="Upload Profile Picture">
                  <Upload size={18} />
                </button>
                <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
              </div>

              <div className="flex items-center justify-center gap-2 mb-2">
                {isEditingName ? (
                  <div className="flex items-center gap-2">
                    <input type="text" value={tempName} onChange={(e) => setTempName(e.target.value)} className="bg-gray-800 px-3 py-1 rounded text-xl border border-gray-600 focus:border-cyan-400 outline-none" autoFocus />
                    <button onClick={handleSaveName} className="text-green-400 hover:text-green-300 transition-colors"><Check size={20} /></button>
                    <button onClick={handleCancelName} className="text-red-400 hover:text-red-300 transition-colors"><X size={20} /></button>
                  </div>
                ) : (
                  <>
                    <h1 className="text-3xl">{userName}</h1>
                    <button onClick={() => setIsEditingName(true)} className="text-gray-400 hover:text-white transition-colors"><Edit2 size={20} /></button>
                  </>
                )}
              </div>

              {userEmail && (
                <div className="flex items-center justify-center gap-2 text-gray-400 mb-4">
                  <Mail size={16} />
                  <p>{userEmail}</p>
                </div>
              )}

              <div className="mb-6">
                {isEditingBio ? (
                  <div className="flex items-center justify-center gap-2">
                    <textarea value={tempBio} onChange={(e) => setTempBio(e.target.value)} className="bg-gray-800 px-3 py-2 rounded border border-gray-600 focus:border-cyan-400 outline-none w-full max-w-md resize-none" rows={2} autoFocus />
                    <div className="flex flex-col gap-1">
                      <button onClick={handleSaveBio} className="text-green-400 hover:text-green-300 transition-colors"><Check size={20} /></button>
                      <button onClick={handleCancelBio} className="text-red-400 hover:text-red-300 transition-colors"><X size={20} /></button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <p className="text-gray-300">{userBio}</p>
                    <button onClick={() => setIsEditingBio(true)} className="text-gray-400 hover:text-white transition-colors"><Edit2 size={16} /></button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap justify-center gap-4 text-sm text-gray-400 mt-6">
                {isEditingCompany ? (
                  <div className="flex items-center gap-2">
                    <Briefcase size={16} />
                    <input type="text" value={tempCompany} onChange={(e) => setTempCompany(e.target.value)} className="bg-gray-800 px-2 py-1 rounded text-sm border border-gray-600 focus:border-cyan-400 outline-none w-32" autoFocus />
                    <button onClick={handleSaveCompany} className="text-green-400 hover:text-green-300"><Check size={16} /></button>
                    <button onClick={handleCancelCompany} className="text-red-400 hover:text-red-300"><X size={16} /></button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 cursor-pointer" onClick={() => setIsEditingCompany(true)}>
                    <Briefcase size={16} />
                    <span>{userCompany || 'Add company'}</span>
                    <Edit2 size={12} className="text-gray-500" />
                  </div>
                )}
                {isEditingLocation ? (
                  <div className="flex items-center gap-2">
                    <MapPin size={16} />
                    <input type="text" value={tempLocation} onChange={(e) => setTempLocation(e.target.value)} className="bg-gray-800 px-2 py-1 rounded text-sm border border-gray-600 focus:border-cyan-400 outline-none w-32" autoFocus />
                    <button onClick={handleSaveLocation} className="text-green-400 hover:text-green-300"><Check size={16} /></button>
                    <button onClick={handleCancelLocation} className="text-red-400 hover:text-red-300"><X size={16} /></button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 cursor-pointer" onClick={() => setIsEditingLocation(true)}>
                    <MapPin size={16} />
                    <span>{userLocation || 'Add location'}</span>
                    <Edit2 size={12} className="text-gray-500" />
                  </div>
                )}
                {joinedDate && (
                  <div className="flex items-center gap-2">
                    <Calendar size={16} />
                    <span>Joined {joinedDate}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-12">
              <div className="flex items-center gap-2 mb-4">
                <Clock className="text-cyan-400" size={20} />
                <h2 className="text-xl">Prompt History</h2>
              </div>
            </div>
          </div>
        </div>

        <div className="p-8 bg-black/40 backdrop-blur-sm overflow-y-auto">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-3 mb-8">
              <Clock className="text-cyan-400" size={24} />
              <h2 className="text-2xl">Prompt History</h2>
            </div>

            <div className="space-y-3">
              {promptHistory.map((item) => (
                <div key={item.id} className="bg-black/40 backdrop-blur-md rounded-xl p-5 hover:bg-black/60 transition-all border border-white/10 hover:border-white/20 cursor-pointer shadow-lg">
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${item.color} flex items-center justify-center flex-shrink-0 shadow-lg`}>
                      <span className="text-lg">{item.avatar}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-4 mb-2">
                        <h3 className="text-base">{item.title}</h3>
                        <span className="text-xs text-gray-400 whitespace-nowrap">{item.timestamp}</span>
                      </div>
                      <p className="text-gray-300 text-sm leading-relaxed mb-3">{item.description}</p>
                      <div className="flex justify-end">
                        <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 rounded-full text-xs border border-emerald-500/30">{item.status}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      <style jsx global>{`
        @keyframes move-twinkle {
          from { background-position: 0 0; }
          to { background-position: -10000px 5000px; }
        }
        .stars {
          background-image: radial-gradient(2px 2px at 20px 30px, #eee, rgba(0,0,0,0)), radial-gradient(2px 2px at 40px 70px, #fff, rgba(0,0,0,0)), radial-gradient(3px 3px at 100px 10px, #ddd, rgba(0,0,0,0));
          background-repeat: repeat;
          background-size: 200px 200px;
          opacity: 0.8;
          animation: move-twinkle 200s linear infinite;
          position: absolute;
          width: 100%;
          height: 100%;
        }
        .stars2 {
          background-image: radial-gradient(3px 3px at 30px 40px, #fff, rgba(0,0,0,0)), radial-gradient(4px 4px at 50px 80px, #eee, rgba(0,0,0,0)), radial-gradient(2px 2px at 120px 20px, #ddd, rgba(0,0,0,0));
          background-repeat: repeat;
          background-size: 300px 300px;
          opacity: 0.6;
          animation: move-twinkle 150s linear infinite;
          position: absolute;
          width: 100%;
          height: 100%;
        }
        .stars3 {
          background-image: radial-gradient(4px 4px at 40px 50px, #ddd, rgba(0,0,0,0)), radial-gradient(5px 5px at 60px 90px, #fff, rgba(0,0,0,0)), radial-gradient(3px 3px at 140px 30px, #eee, rgba(0,0,0,0));
          background-repeat: repeat;
          background-size: 400px 400px;
          opacity: 0.4;
          animation: move-twinkle 100s linear infinite;
          position: absolute;
          width: 100%;
          height: 100%;
        }
      `}</style>
    </div>
  );
}
