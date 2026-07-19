import React, { useState, useEffect } from 'react';
import { Search, HeartHandshake, ShieldAlert, CheckCircle, RefreshCw, MessageSquare, Clock, UserCheck } from 'lucide-react';
import { User, Donation, RequestItem } from '../types';

interface ReceiverPanelProps {
  user: User;
  onLogout: () => void;
  onUpdateUser: (newUser: User) => void;
}

export default function ReceiverPanel({ user, onLogout, onUpdateUser }: ReceiverPanelProps) {
  const [activeTab, setActiveTab] = useState<'browse' | 'requests'>('browse');
  const [availableFood, setAvailableFood] = useState<Donation[]>([]);
  const [myRequests, setMyRequests] = useState<RequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Request modal state
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedDonation, setSelectedDonation] = useState<Donation | null>(null);
  const [remarks, setRemarks] = useState('');

  // Profile Form state
  const [profileName, setProfileName] = useState(user.name);
  const [profilePhone, setProfilePhone] = useState(user.phone || '');
  const [profileAddress, setProfileAddress] = useState(user.address || '');
  const [profilePassword, setProfilePassword] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const fetchDashboardData = () => {
    setLoading(true);
    setError(null);
    
    // Fetch available food postings
    const p1 = fetch('/api/donations')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          // Filter only Available listings
          setAvailableFood(data.filter(d => d.status === 'Available'));
        }
      });

    // Fetch requests made by this receiver
    const p2 = fetch(`/api/requests?receiverId=${user.id}`)
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setMyRequests(data);
        }
      });

    Promise.all([p1, p2])
      .catch(() => setError('Error loading active dashboard data.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDashboardData();
  }, [user.id]);

  const handleOpenRequest = (donation: Donation) => {
    setSelectedDonation(donation);
    setRemarks('Requesting for immediate food redistribution at welfare home center.');
    setShowRequestModal(true);
  };

  const handleConfirmRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDonation) return;

    fetch('/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        donationId: selectedDonation.id,
        receiverId: user.id,
        remarks: remarks
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          setError(data.error);
        } else {
          setSuccessMsg('Food request successfully submitted to Donor & Administrator!');
          setShowRequestModal(false);
          setSelectedDonation(null);
          fetchDashboardData();
          setTimeout(() => setSuccessMsg(null), 4000);
        }
      })
      .catch(() => setError('Network error submitting request.'));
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
        role: 'receiver',
        password: profilePassword
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.error) {
          setError(data.error);
        } else {
          setSuccessMsg('Receiver profile updated successfully!');
          onUpdateUser(data.user);
          setProfilePassword('');
          setTimeout(() => setSuccessMsg(null), 3000);
        }
      })
      .catch(() => setError('Failed to apply profile changes.'));
  };

  const handleDeleteAccount = () => {
    fetch('/api/auth/delete-account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: user.id, role: 'receiver' })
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
      .catch(() => setError('Failed to purge receiver profile.'));
  };

  // Filter food postings based on search query
  const filteredFood = availableFood.filter(d => 
    d.food_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.donor_name?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Helper lists of requested ids to show "Requested" badge in search listings
  const activeRequestedIds = myRequests
    .filter(r => r.status === 'Pending' || r.status === 'Approved')
    .map(r => r.donationId);

  return (
    <div className="bg-slate-50 min-h-screen py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Messages center */}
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
          {/* Left Sidebar: Profile Settings */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bento-card">
              <div className="text-center pb-6 border-b border-slate-100">
                <div className="w-16 h-16 bg-orange-100 text-orange-800 rounded-full flex items-center justify-center mx-auto text-xl font-bold mb-3 uppercase shadow-inner">
                  {user.name.substring(0, 2)}
                </div>
                <h2 className="text-lg font-bold text-slate-800">{user.name}</h2>
                <span className="bg-orange-50 text-orange-700 border border-orange-100 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mt-1.5 inline-block">
                  Verified Receiver NGO
                </span>
              </div>

              {/* Profile updates */}
              <form onSubmit={handleUpdateProfile} className="mt-6 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Email Address</label>
                  <input type="text" className="w-full bg-slate-50 text-slate-400 border-slate-200 rounded-lg text-sm p-2" value={user.email} disabled />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">NGO / Center Name</label>
                  <input type="text" className="w-full border-slate-200 rounded-lg text-sm p-2.5" value={profileName} onChange={(e) => setProfileName(e.target.value)} required />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Contact Phone</label>
                  <input type="text" className="w-full border-slate-200 rounded-lg text-sm p-2.5" value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} required />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Redistribution Base Address</label>
                  <textarea className="w-full border-slate-200 rounded-lg text-sm p-2.5 h-20" value={profileAddress} onChange={(e) => setProfileAddress(e.target.value)} required />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-500 block mb-1">Update Password <span className="text-slate-400 font-normal">(Leave blank to keep)</span></label>
                  <input type="password" placeholder="••••••••" className="w-full border-slate-200 rounded-lg text-sm p-2.5" value={profilePassword} onChange={(e) => setProfilePassword(e.target.value)} />
                </div>
                <button type="submit" className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg py-2.5 text-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer">
                  <UserCheck className="w-4 h-4" /> Save Receiver Settings
                </button>
              </form>

              {/* Delete profile */}
              <button 
                onClick={() => setShowDeleteModal(true)} 
                className="w-full mt-6 bg-rose-50 hover:bg-rose-100 text-rose-700 font-semibold border border-rose-100 rounded-lg py-2 text-xs transition-all cursor-pointer"
              >
                Permanently Delete Receiver Profile
              </button>
            </div>
          </div>

          {/* Right Main Panel: Browse Food or Request Tracker */}
          <div className="lg:col-span-8">
            
            {/* Nav pills */}
            <div className="flex gap-2 mb-6 border-b border-slate-200 pb-3">
              <button 
                onClick={() => setActiveTab('browse')}
                className={`px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${activeTab === 'browse' ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10' : 'text-slate-500 hover:text-slate-800 bg-white border'}`}
              >
                <Search className="w-3.5 h-3.5" /> Browse Available Food
              </button>
              <button 
                onClick={() => setActiveTab('requests')}
                className={`px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1.5 ${activeTab === 'requests' ? 'bg-orange-500 text-white shadow-md shadow-orange-500/10' : 'text-slate-500 hover:text-slate-800 bg-white border'}`}
              >
                <HeartHandshake className="w-3.5 h-3.5" /> My Request Queue ({myRequests.length})
              </button>
            </div>

            {/* Tab Panel 1: Browse available listings */}
            {activeTab === 'browse' && (
              <div className="space-y-6">
                {/* Search Bar filter */}
                <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center gap-3">
                  <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
                  <input 
                    type="text" 
                    placeholder="Search by food name, category, or donor..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full border-0 bg-transparent text-sm text-slate-800 focus:ring-0 p-0 outline-none"
                  />
                </div>

                {loading ? (
                  <div className="text-center py-12 font-medium text-slate-500 flex items-center justify-center gap-2">
                    <RefreshCw className="animate-spin w-5 h-5 text-orange-500" /> Connecting to active SQL View...
                  </div>
                ) : filteredFood.length === 0 ? (
                  <div className="text-center py-16 bg-white border border-slate-200 rounded-2xl shadow-sm">
                    <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                    <p className="text-slate-500 font-semibold">No available food posts match search query.</p>
                    <p className="text-xs text-slate-400 mt-1">Please refresh or wait for donors to publish surplus batches.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredFood.map((d) => (
                      <div key={d.id} className="bento-card overflow-hidden flex flex-col hover:border-orange-300 transition-all">
                        {/* Header metadata */}
                        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                          <span className="bg-emerald-55 text-emerald-800 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                            {d.category}
                          </span>
                          <span className="text-slate-400 text-[10px] font-semibold flex items-center gap-1">
                            <Clock className="w-3 h-3" /> Best before: {new Date(d.expiry_date).toLocaleDateString()}
                          </span>
                        </div>

                        {/* Body details */}
                        <div className="pt-4 flex-1 space-y-4">
                          <div>
                            <h4 className="text-base font-bold text-slate-800">{d.food_name}</h4>
                            <div className="mt-1 flex items-baseline gap-1">
                              <span className="text-slate-400 text-xs">Quantity:</span>
                              <span className="text-sm font-bold text-orange-600">{d.quantity}</span>
                            </div>
                          </div>

                          <div className="border-t border-slate-100 pt-3.5 space-y-1.5 text-xs text-slate-500">
                            <div className="flex items-center gap-1.5"><span className="font-bold text-slate-600">Donor:</span> {d.donor_name}</div>
                            <div className="flex items-center gap-1.5"><span className="font-bold text-slate-600">Phone:</span> {d.donor_phone}</div>
                            <div className="flex items-baseline gap-1.5"><span className="font-bold text-slate-600 flex-shrink-0">Pickup:</span> <span className="line-clamp-2">{d.pickup_address}</span></div>
                          </div>
                        </div>

                        {/* Footer action */}
                        <div className="pt-4">
                          {activeRequestedIds.includes(d.id) ? (
                            <button className="w-full bg-slate-100 border border-slate-200 text-slate-500 font-semibold rounded-lg py-2 text-xs flex items-center justify-center gap-1.5" disabled>
                              <CheckCircle className="w-4 h-4 text-slate-400" /> Already Requested / Pending
                            </button>
                          ) : (
                            <button 
                              onClick={() => handleOpenRequest(d)} 
                              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold rounded-lg py-2 text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                            >
                              Request This Food Batch
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Tab Panel 2: Request history tracker */}
            {activeTab === 'requests' && (
              <div className="bento-card">
                <div className="pb-4 border-b border-slate-100 mb-6">
                  <h3 className="text-md font-bold text-slate-800">My Food Requests</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Audit log of submitted requests and administrative coordination status.</p>
                </div>

                <div className="overflow-x-auto">
                  {loading ? (
                    <div className="text-center py-10 text-slate-400">Loading requests...</div>
                  ) : myRequests.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                      <HeartHandshake className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                      <p className="text-slate-500 font-semibold">You haven't requested any food yet.</p>
                    </div>
                  ) : (
                    <table className="w-full text-left text-xs text-slate-600 border-collapse">
                      <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-100">
                        <tr>
                          <th className="p-4 rounded-l-lg">Requested Item</th>
                          <th className="p-4">Donor Name</th>
                          <th className="p-4">Submit Date</th>
                          <th className="p-4 text-center">Coordination Status</th>
                          <th className="p-4 rounded-r-lg">Remarks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {myRequests.map((r) => (
                          <tr key={r.id} className="hover:bg-slate-50/50">
                            <td className="p-4">
                              <div className="font-bold text-slate-800">{r.food_name}</div>
                              <span className="bg-slate-100 text-slate-600 text-[10px] font-medium border border-slate-200 px-1.5 py-0.5 rounded mt-1 inline-block">Qty: {r.quantity}</span>
                            </td>
                            <td className="p-4">
                              <div className="font-semibold text-slate-700">{r.donor_name}</div>
                              <div className="text-slate-400 text-[11px]">{r.donor_phone}</div>
                            </td>
                            <td className="p-4">{new Date(r.request_date).toLocaleDateString()}</td>
                            <td className="p-4 text-center">
                              {r.status === 'Pending' ? (
                                <span className="status-chip status-assigned">Pending Review</span>
                              ) : r.status === 'Approved' ? (
                                <span className="status-chip status-available">Approved (Ready)</span>
                              ) : r.status === 'Completed' ? (
                                <span className="status-chip status-distributed">Completed</span>
                              ) : (
                                <span className="status-chip status-rejected">Rejected</span>
                              )}
                            </td>
                            <td className="p-4 text-slate-500 max-w-xs truncate">{r.remarks || '-'}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Modal: Confirm Request */}
        {showRequestModal && selectedDonation && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-100 p-6 max-w-md w-full shadow-2xl relative">
              <h3 className="text-lg font-bold text-slate-800 mb-2 flex items-center gap-2">
                <HeartHandshake className="text-orange-500 w-5 h-5" /> Request Food Allocation
              </h3>
              <p className="text-xs text-slate-400 mb-4">You are requesting this food batch for redistribution at your center. Admins will verify matching requirements.</p>
              
              <form onSubmit={handleConfirmRequest} className="space-y-4">
                <div className="p-3 bg-slate-50 border rounded-lg text-xs space-y-1.5">
                  <div><strong>Food Item:</strong> {selectedDonation.food_name}</div>
                  <div><strong>Quantity:</strong> {selectedDonation.quantity}</div>
                  <div><strong>Pickup Coordinates:</strong> {selectedDonation.pickup_address}</div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Remarks / Distribution Intent</label>
                  <textarea 
                    className="w-full border-slate-250 rounded-lg text-xs p-2.5 h-20 focus:ring-1 focus:ring-orange-500 outline-none"
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Enter details on how you plan to distribute this food..."
                    required
                  />
                </div>

                <div className="flex gap-3 justify-end pt-2 border-t">
                  <button type="button" onClick={() => { setShowRequestModal(false); setSelectedDonation(null); }} className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold px-4 py-2 rounded-lg text-xs cursor-pointer">Cancel</button>
                  <button type="submit" className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-4 py-2 rounded-lg text-xs cursor-pointer">Submit Request</button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal: Account Deletion confirmation */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-100 p-6 max-w-md w-full shadow-2xl relative">
              <div className="text-center">
                <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-slate-800 mb-1">Critical Account Deletion</h3>
                <p className="text-xs text-slate-500 mb-5">This action is irreversible. All of your submitted request histories will be immediately purged due to SQL Cascade delete rules.</p>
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
