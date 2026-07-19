import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, ShieldAlert, CheckCircle, RefreshCw, LogOut, Clock, UserCheck } from 'lucide-react';
import { User, Donation } from '../types';

interface DonorPanelProps {
  user: User;
  onLogout: () => void;
  onUpdateUser: (newUser: User) => void;
}

export default function DonorPanel({ user, onLogout, onUpdateUser }: DonorPanelProps) {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Forms state
  const [foodName, setFoodName] = useState('');
  const [category, setCategory] = useState('');
  const [quantity, setQuantity] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [pickupAddress, setPickupAddress] = useState(user.address || '');
  
  // Profile Form
  const [profileName, setProfileName] = useState(user.name);
  const [profilePhone, setProfilePhone] = useState(user.phone || '');
  const [profileAddress, setProfileAddress] = useState(user.address || '');
  const [profilePassword, setProfilePassword] = useState('');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingDonation, setEditingDonation] = useState<Donation | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const fetchDonations = () => {
    setLoading(true);
    fetch(`/api/donations?donorId=${user.id}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setDonations(data);
        }
      })
      .catch(() => setError('Failed to retrieve donation entries.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDonations();
  }, [user.id]);

  const handleAddDonation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!foodName || !category || !quantity || !expiryDate || !pickupAddress) {
      setError('Please complete all donation details.');
      return;
    }

    fetch('/api/donations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        donorId: user.id,
        food_name: foodName,
        category,
        quantity,
        expiry_date: expiryDate,
        pickup_address: pickupAddress
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          setError(data.error);
        } else {
          setSuccessMsg('Excess food donation published successfully!');
          setShowAddModal(false);
          // clear form
          setFoodName('');
          setCategory('');
          setQuantity('');
          setExpiryDate('');
          fetchDonations();
          setTimeout(() => setSuccessMsg(null), 3000);
        }
      })
      .catch(() => setError('Network failure while saving donation posting.'));
  };

  const handleOpenEdit = (donation: Donation) => {
    setEditingDonation(donation);
    setFoodName(donation.food_name);
    setCategory(donation.category);
    setQuantity(donation.quantity);
    setExpiryDate(donation.expiry_date);
    setPickupAddress(donation.pickup_address);
    setShowEditModal(true);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDonation) return;

    fetch(`/api/donations/${editingDonation.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        food_name: foodName,
        category,
        quantity,
        expiry_date: expiryDate,
        pickup_address: pickupAddress
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          setError(data.error);
        } else {
          setSuccessMsg('Donation item details updated successfully!');
          setShowEditModal(false);
          setEditingDonation(null);
          // clear forms
          setFoodName('');
          setCategory('');
          setQuantity('');
          setExpiryDate('');
          fetchDonations();
          setTimeout(() => setSuccessMsg(null), 3000);
        }
      })
      .catch(() => setError('Failed to apply edit modifications.'));
  };

  const handleDeleteDonation = (id: number) => {
    if (!confirm('Are you sure you want to delete this food posting? This is an irreversible database query deletion.')) return;

    fetch(`/api/donations/${id}`, { method: 'DELETE' })
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          setError(data.error);
        } else {
          setSuccessMsg('Donation listing deleted successfully.');
          fetchDonations();
          setTimeout(() => setSuccessMsg(null), 3000);
        }
      })
      .catch(() => setError('Error performing deletion action.'));
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    fetch('/api/auth/update-profile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: user.id,
        name: profileName,
        phone: profilePhone,
        address: profileAddress,
        role: 'donor',
        password: profilePassword
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          setError(data.error);
        } else {
          setSuccessMsg('Profile updated successfully!');
          onUpdateUser(data.user);
          setProfilePassword('');
          setTimeout(() => setSuccessMsg(null), 4000);
        }
      })
      .catch(() => setError('Network error updating profile'));
  };

  const handleDeleteAccount = () => {
    fetch('/api/auth/delete-account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: user.id, role: 'donor' })
    })
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          setError(data.error);
        } else {
          setShowDeleteModal(false);
          onLogout();
        }
      })
      .catch(() => setError('Network error purging account.'));
  };

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Alerts Console */}
        {error && (
          <div className="mb-4 bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl text-sm flex items-center justify-between">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="text-rose-500 font-bold hover:text-rose-800">Dismiss</button>
          </div>
        )}
        {successMsg && (
          <div className="mb-4 bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm flex items-center justify-between">
            <span className="flex items-center gap-1.5"><CheckCircle className="w-4 h-4 text-emerald-600" /> {successMsg}</span>
            <button onClick={() => setSuccessMsg(null)} className="text-emerald-500 font-bold hover:text-emerald-800">Dismiss</button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Area */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bento-card">
              <div className="text-center pb-6 border-b border-slate-100">
                <div className="w-16 h-16 bg-green-100 text-green-800 rounded-full flex items-center justify-center mx-auto text-xl font-bold mb-3 uppercase shadow-inner">
                  {user.name.substring(0, 2)}
                </div>
                <h2 className="text-lg font-bold text-slate-800">{user.name}</h2>
                <span className="bg-green-50 text-green-700 border border-green-100 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mt-1.5 inline-block">
                  Verified Food Donor
                </span>
              </div>

              {/* Profile updates */}
              <form onSubmit={handleUpdateProfile} className="mt-6 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Email Coordinates</label>
                  <input type="text" className="w-full bg-slate-50 text-slate-400 border-slate-200 rounded-lg text-sm p-2" value={user.email} disabled />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Business/Donor Name</label>
                  <input type="text" className="w-full border-slate-200 rounded-lg text-sm p-2.5" value={profileName} onChange={(e) => setProfileName(e.target.value)} required />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Contact Phone</label>
                  <input type="text" className="w-full border-slate-200 rounded-lg text-sm p-2.5" value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} required />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Pickup Address</label>
                  <textarea className="w-full border-slate-200 rounded-lg text-sm p-2.5 h-20" value={profileAddress} onChange={(e) => setProfileAddress(e.target.value)} required />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Update Hashed Password <span className="text-slate-400 font-normal">(Leave blank to retain)</span></label>
                  <input type="password" placeholder="••••••••" className="w-full border-slate-200 rounded-lg text-sm p-2.5" value={profilePassword} onChange={(e) => setProfilePassword(e.target.value)} />
                </div>
                <button type="submit" className="w-full bg-green-700 hover:bg-green-800 text-white font-semibold rounded-lg py-2.5 text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer">
                  <UserCheck className="w-4 h-4" /> Save Profile Details
                </button>
              </form>

              {/* Delete account */}
              <button 
                onClick={() => setShowDeleteModal(true)} 
                className="w-full mt-6 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold border border-rose-100 rounded-lg py-2 text-xs transition-all cursor-pointer"
              >
                Permanently Delete Donor Profile
              </button>
            </div>
          </div>

          {/* Main Content Listings Area */}
          <div className="lg:col-span-8">
            <div className="bento-card">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div>
                  <h3 className="text-lg font-bold text-slate-800">Donation Registry</h3>
                  <p className="text-slate-500 text-xs mt-0.5">List and track current surplus listings allocated to receiving networks.</p>
                </div>
                <button 
                  onClick={() => {
                    setFoodName('');
                    setCategory('');
                    setQuantity('');
                    setExpiryDate('');
                    setPickupAddress(user.address || '');
                    setShowAddModal(true);
                  }}
                  className="bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm rounded-lg px-4 py-2.5 shadow-md shadow-orange-500/10 flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Post Surplus Food
                </button>
              </div>

              {/* Data Table */}
              <div className="mt-6 overflow-x-auto">
                {loading ? (
                  <div className="text-center py-10 font-medium text-slate-500 flex items-center justify-center gap-2">
                    <RefreshCw className="animate-spin w-5 h-5 text-green-600" /> Pulling listing states...
                  </div>
                ) : donations.length === 0 ? (
                  <div className="text-center py-16 text-slate-400">
                    <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500 font-semibold">No food donations posted yet.</p>
                    <p className="text-xs text-slate-400 mt-1">Publish fresh excess food items to link with community NGO lines.</p>
                  </div>
                ) : (
                  <table className="w-full text-left text-xs text-slate-600 border-collapse">
                    <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                      <tr>
                        <th className="p-4 rounded-l-lg">Food Description</th>
                        <th className="p-4">Category</th>
                        <th className="p-4">Quantity</th>
                        <th className="p-4">Best Before</th>
                        <th className="p-4 text-center">Status</th>
                        <th className="p-4 text-right rounded-r-lg">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {donations.map((d) => (
                        <tr key={d.id} className="hover:bg-slate-50/50">
                          <td className="p-4 font-bold text-slate-800">{d.food_name}</td>
                          <td className="p-4"><span className="bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-full font-medium">{d.category}</span></td>
                          <td className="p-4 font-semibold text-slate-700">{d.quantity}</td>
                          <td className="p-4 font-medium">{new Date(d.expiry_date).toLocaleDateString()}</td>
                          <td className="p-4 text-center">
                            {d.status === 'Available' ? (
                              <span className="status-chip status-available">Available</span>
                            ) : d.status === 'Assigned' ? (
                              <span className="status-chip status-assigned">Assigned</span>
                            ) : (
                              <span className="status-chip status-distributed">Distributed</span>
                            )}
                          </td>
                          <td className="p-4 text-right">
                            {d.status === 'Available' ? (
                              <div className="flex justify-end gap-1.5">
                                <button onClick={() => handleOpenEdit(d)} className="text-slate-500 hover:text-green-700 border border-slate-200 hover:border-green-200 bg-white p-1.5 rounded-md shadow-sm cursor-pointer" title="Edit Post"><Edit2 className="w-3.5 h-3.5" /></button>
                                <button onClick={() => handleDeleteDonation(d.id)} className="text-slate-500 hover:text-rose-600 border border-slate-200 hover:border-rose-200 bg-white p-1.5 rounded-md shadow-sm cursor-pointer" title="Purge Post"><Trash2 className="w-3.5 h-3.5" /></button>
                              </div>
                            ) : (
                              <span className="text-slate-400 italic text-[11px] font-medium" title="Items booked by Receiver cannot be changed.">Locked</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Modal: Publish Food */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-100 p-6 max-w-lg w-full shadow-2xl relative">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Plus className="text-emerald-500 w-5 h-5" /> Post Excess Surplus Food
              </h3>
              <form onSubmit={handleAddDonation} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Food Items Description</label>
                  <input type="text" placeholder="e.g. Mixed Curry & Rice, Wheat Breads" className="w-full border-slate-250 rounded-lg text-sm p-2.5" value={foodName} onChange={(e) => setFoodName(e.target.value)} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Category Classification</label>
                    <select className="w-full border-slate-250 rounded-lg text-sm p-2.5" value={category} onChange={(e) => setCategory(e.target.value)} required>
                      <option value="">Select Option</option>
                      <option value="Cooked Food">Cooked Food</option>
                      <option value="Raw Ingredients">Raw Ingredients</option>
                      <option value="Packaged Food">Packaged Food</option>
                      <option value="Bakery">Bakery</option>
                      <option value="Dairy Products">Dairy Products</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Quantity/Volume</label>
                    <input type="text" placeholder="e.g. 30 servings, 10 packets" className="w-full border-slate-250 rounded-lg text-sm p-2.5" value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Expiry/Best Before Date</label>
                  <input type="date" className="w-full border-slate-250 rounded-lg text-sm p-2.5" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} min={new Date().toISOString().split('T')[0]} required />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Pickup Coordinates/Address</label>
                  <textarea className="w-full border-slate-250 rounded-lg text-sm p-2.5 h-20" value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} required />
                </div>
                <div className="flex gap-3 justify-end pt-2 border-t border-slate-100">
                  <button type="button" onClick={() => setShowAddModal(false)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2.5 rounded-lg text-sm cursor-pointer">Cancel</button>
                  <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2.5 rounded-lg text-sm cursor-pointer">Publish Posting</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Edit Posting */}
        {showEditModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-100 p-6 max-w-lg w-full shadow-2xl relative">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Edit2 className="text-emerald-500 w-5 h-5" /> Edit Surplus Food Listing
              </h3>
              <form onSubmit={handleSaveEdit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Food Items Description</label>
                  <input type="text" className="w-full border-slate-250 rounded-lg text-sm p-2.5" value={foodName} onChange={(e) => setFoodName(e.target.value)} required />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Category Classification</label>
                    <select className="w-full border-slate-250 rounded-lg text-sm p-2.5" value={category} onChange={(e) => setCategory(e.target.value)} required>
                      <option value="Cooked Food">Cooked Food</option>
                      <option value="Raw Ingredients">Raw Ingredients</option>
                      <option value="Packaged Food">Packaged Food</option>
                      <option value="Bakery">Bakery</option>
                      <option value="Dairy Products">Dairy Products</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 block mb-1">Quantity/Volume</label>
                    <input type="text" className="w-full border-slate-250 rounded-lg text-sm p-2.5" value={quantity} onChange={(e) => setQuantity(e.target.value)} required />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Expiry/Best Before Date</label>
                  <input type="date" className="w-full border-slate-250 rounded-lg text-sm p-2.5" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} min={new Date().toISOString().split('T')[0]} required />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Pickup Coordinates/Address</label>
                  <textarea className="w-full border-slate-250 rounded-lg text-sm p-2.5 h-20" value={pickupAddress} onChange={(e) => setPickupAddress(e.target.value)} required />
                </div>
                <div className="flex gap-3 justify-end pt-2 border-t border-slate-100">
                  <button type="button" onClick={() => { setShowEditModal(false); setEditingDonation(null); }} className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2.5 rounded-lg text-sm cursor-pointer">Cancel</button>
                  <button type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2.5 rounded-lg text-sm cursor-pointer">Save Changes</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Delete Account */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-100 p-6 max-w-md w-full shadow-2xl relative">
              <div className="text-center">
                <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-slate-800 mb-1">Critical Account Deletion</h3>
                <p className="text-xs text-slate-500 mb-5">This action is irreversible. All of your historical food postings will be immediately purged due to SQL Cascade delete rules.</p>
                <div className="flex gap-3 justify-center">
                  <button onClick={() => setShowDeleteModal(false)} className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded-lg text-xs cursor-pointer">Abort Action</button>
                  <button onClick={handleDeleteAccount} className="bg-rose-600 hover:bg-rose-700 text-white font-semibold px-4 py-2 rounded-lg text-xs cursor-pointer">Yes, Purge Permanently</button>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
