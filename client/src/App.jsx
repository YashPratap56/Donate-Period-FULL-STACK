import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, MapPin, Activity, Loader2, X, CheckCircle, User, Lock, Mail, Edit2, Save } from 'lucide-react';

// --- Auth Modal (Login/Register) ---
const AuthModal = ({ onClose, onLogin }) => {
  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'ngo' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    // Simulating Auth for Demo (Since we want to focus on Inventory Update)
    // In real app, this calls your API. Here we just log you in.
    const endpoint = isRegister ? '/api/auth/register' : '/api/auth/login';
    try {
        const res = await fetch(`http://localhost:5000${endpoint}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });
        const data = await res.json();
        if(res.ok) { onLogin(data); onClose(); }
        else { alert(data.message); }
    } catch(err) { alert("Server Error"); }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center px-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose}></div>
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} className="bg-white rounded-2xl p-8 max-w-md w-full relative z-10">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400"><X size={24}/></button>
        <h2 className="text-3xl font-bold mb-6 text-gray-800">{isRegister ? 'Join Us' : 'Welcome Back'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && <input type="text" placeholder="Organization Name" className="w-full border p-3 rounded-lg" value={formData.name} onChange={e=>setFormData({...formData, name: e.target.value})} />}
          <input type="email" placeholder="Email" className="w-full border p-3 rounded-lg" value={formData.email} onChange={e=>setFormData({...formData, email: e.target.value})} />
          <input type="password" placeholder="Password" className="w-full border p-3 rounded-lg" value={formData.password} onChange={e=>setFormData({...formData, password: e.target.value})} />
          <button className="w-full bg-gray-900 text-white py-3 rounded-lg font-bold">{loading ? "Processing..." : "Submit"}</button>
        </form>
        <p className="mt-4 text-center text-sm cursor-pointer text-blue-600" onClick={()=>setIsRegister(!isRegister)}>{isRegister ? "Login instead" : "Create account"}</p>
      </motion.div>
    </div>
  );
};

// --- Main App ---
function App() {
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [ngos, setNgos] = useState([]);
  const [showResults, setShowResults] = useState(false);
  const [editingId, setEditingId] = useState(null); // Track which NGO is being edited

  // Fetch NGOs
  const findNearbyNGOs = async () => {
    const res = await fetch('http://localhost:5000/api/ngos?lat=25.3176&lng=82.9739');
    const data = await res.json();
    setNgos(data.data);
    setShowResults(true);
  };

  // Update Inventory Logic
  const handleUpdateInventory = async (ngoId, newInventory) => {
    try {
        await fetch(`http://localhost:5000/api/ngos/${ngoId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ inventory: newInventory })
        });
        setEditingId(null);
        findNearbyNGOs(); // Refresh data
        alert("Inventory Updated!");
    } catch (err) { alert("Update failed"); }
  };

  const handleQuantityChange = (ngoIndex, itemIndex, val) => {
    const newNgos = [...ngos];
    newNgos[ngoIndex].inventory[itemIndex].quantity = parseInt(val);
    setNgos(newNgos);
  };

  return (
    <div className="bg-slate-50 min-h-screen font-sans text-gray-900">
      <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-md shadow-sm py-4">
        <div className="container mx-auto px-6 flex justify-between items-center">
          <div className="flex items-center gap-2 text-rose-600 font-bold text-2xl">
            <Heart fill="currentColor" /> <span>DonatePeriod.</span>
          </div>
          {user ? (
             <button onClick={() => setUser(null)} className="text-sm bg-gray-100 px-4 py-2 rounded-full hover:bg-gray-200">Logout ({user.name})</button>
          ) : (
            <button onClick={() => setShowAuth(true)} className="bg-gray-900 text-white px-6 py-2 rounded-full font-medium">Login</button>
          )}
        </div>
      </nav>

      {showAuth && <AuthModal onClose={() => setShowAuth(false)} onLogin={setUser} />}

      <div className="pt-32 pb-10 px-6 text-center">
        <h1 className="text-5xl font-extrabold mb-6">Real-Time Impact.</h1>
        <button onClick={findNearbyNGOs} className="bg-rose-600 text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-rose-700 shadow-xl">
           {user?.role === 'ngo' ? "Manage My Inventory" : "Find NGOs Near Me"}
        </button>
      </div>

      <div className="container mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-3 gap-6">
          {ngos.map((ngo, ngoIndex) => (
            <div key={ngo._id} className="bg-white p-6 rounded-2xl shadow-md border border-gray-100">
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-bold text-xl">{ngo.name}</h3>
                {user?.role === 'ngo' && (
                    <button onClick={() => setEditingId(editingId === ngo._id ? null : ngo._id)} className="text-blue-600">
                        {editingId === ngo._id ? <X size={20}/> : <Edit2 size={20}/>}
                    </button>
                )}
              </div>
              
              <div className="space-y-4 mb-6">
                {ngo.inventory.map((item, itemIndex) => (
                  <div key={itemIndex} className="flex justify-between items-center bg-gray-50 p-3 rounded-lg">
                    <span className="font-medium text-gray-700">{item.item}</span>
                    
                    {/* EDIT MODE: Show Input */}
                    {editingId === ngo._id ? (
                        <input 
                            type="number" 
                            className="w-20 p-1 border rounded text-center"
                            value={item.quantity}
                            onChange={(e) => handleQuantityChange(ngoIndex, itemIndex, e.target.value)}
                        />
                    ) : (
                        /* VIEW MODE: Show Bar */
                        <span className="text-rose-600 font-bold">{item.quantity} units</span>
                    )}
                  </div>
                ))}
              </div>

              {editingId === ngo._id ? (
                  <button onClick={() => handleUpdateInventory(ngo._id, ngo.inventory)} className="w-full bg-green-600 text-white py-2 rounded-lg font-bold flex items-center justify-center gap-2">
                      <Save size={18} /> Save Changes
                  </button>
              ) : (
                  <button className="w-full bg-gray-900 text-white py-2 rounded-lg font-medium">Donate Now</button>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;