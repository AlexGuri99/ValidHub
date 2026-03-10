"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/utils/supabase/client";
import { Trash2, Mail, Clock, Plus, User as UserIcon, Crown, ImageIcon, Users, ReceiptText, Save, Loader2 } from "lucide-react";
import ActionModal, { ActionType } from "../ActionModal";
import { updateEmail } from "@/app/settings/actions";
import { transferOwnership, removeTeamMember, deleteBusiness, deleteUserAccount } from "@/app/business/settings/actions";
import LogoUploader from "./LogoUploader";
import UpdateReceiptModal from "./UpdateReceiptModal";

interface Props {
    businessId: string;
    planTier: string;
    businessName: string;
    currentLogo: string | null;
}

interface TeamMember {
    id: string; // admin ID
    profile_id: string; // User ID
    role: string;
    status: 'active' | 'invited';
    invite_email: string | null;
    profiles?: {
        email: string;
    } | null;
}

export default function SeatsSettings({ businessId, planTier, businessName, currentLogo }: Props) {
    const [members, setMembers] = useState<TeamMember[]>([]);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [currentUser, setCurrentUser] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    // Invite State
    const [inviteEmail, setInviteEmail] = useState("");
    const [isInviting, setIsInviting] = useState(false);
    const [error, setError] = useState("");

    // Modal / Action State
    const [actionModalType, setActionModalType] = useState<ActionType>(null);
    const [showTransferModal, setShowTransferModal] = useState(false);
    const [showDeleteBusinessModal, setShowDeleteBusinessModal] = useState(false);
    const [showReceiptModal, setShowReceiptModal] = useState(false);
    const [isDeletingAccount, setIsDeletingAccount] = useState(false);

    // Inputs for Modals
    const [selectedNewOwner, setSelectedNewOwner] = useState("");
    const [deleteConfirmationEmail, setDeleteConfirmationEmail] = useState("");

    const supabase = createClient();

    // Limits
    const SEAT_LIMITS: Record<string, number> = { free: 3, pro: 9, advanced: 999999 };
    const limit = SEAT_LIMITS[planTier] || 3;
    const usedSeats = members.length;
    const isUnlimited = limit > 1000;

    // Branding State
    const [description, setDescription] = useState("");
    const [contactEmail, setContactEmail] = useState("");
    const [isSavingBranding, setIsSavingBranding] = useState(false);
    const [brandingMessage, setBrandingMessage] = useState({ type: '', text: '' });

    // Fetch Data
    // Wrap in useCallback
    const fetchData = useCallback(async () => {
        const { data: { user } } = await supabase.auth.getUser();
        setCurrentUser(user);

        // Fetch team members
        const { data, error } = await supabase
            .from('business_admins')
            .select(`id, profile_id, role, status, invite_email, profiles ( email )`)
            .eq('business_id', businessId);

        if (error) console.error(error);

        // Fetch branding details
        const { data: bData } = await supabase
            .from('businesses')
            .select('description, contact_email')
            .eq('id', businessId)
            .single();

        if (bData) {
            setDescription(bData.description || "");
            setContactEmail(bData.contact_email || "");
        }

        // @ts-expect-error: Complex join type mismatch with Supabase generated types
        if (data) setMembers(data);
        setLoading(false);
    }, [businessId, supabase]);

    // Update useEffect dependency
    useEffect(() => { fetchData(); }, [fetchData]);

    // Helpers
    const getRole = (pid: string) => members.find(m => m.profile_id === pid)?.role;
    const isOwner = currentUser && getRole(currentUser.id) === 'owner';
    const activeMembers = members.filter(m => m.status === 'active' && m.profile_id !== currentUser?.id);

    // Find my own member record for the "Delete my account" button
    const myMemberRecord = members.find(m => m.profile_id === currentUser?.id);

    // --- HANDLERS ---

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsInviting(true);

        const targetEmail = inviteEmail.trim().toLowerCase();

        if (usedSeats >= limit) {
            setError(`Upgrade your plan to add more seats. Limit is ${limit}.`);
            setIsInviting(false);
            return;
        }

        // Check Duplicates
        const isDuplicate = members.some(member => {
            const activeEmail = member.profiles?.email?.toLowerCase();
            const invited = member.invite_email?.toLowerCase();
            return activeEmail === targetEmail || invited === targetEmail;
        });

        if (isDuplicate) {
            setError("User already in team or invited.");
            setIsInviting(false);
            return;
        }

        try {
            const { error } = await supabase.from('business_admins').insert({
                business_id: businessId,
                invite_email: targetEmail,
                role: 'editor',
                status: 'invited'
            });
            if (error) throw error;
            setInviteEmail("");
            fetchData();
        } catch (err: unknown) {
            setError((err as Error).message || "An error occurred");
        } finally {
            setIsInviting(false);
        }
    };

    const handleEmailUpdate = async (val: string) => {
        const res = await updateEmail(val);
        if (res.error) alert(res.error);
        else alert("Confirmation link sent.");
        setActionModalType(null);
    };

    const handleTransferOwnership = async () => {
        if (!selectedNewOwner) return;
        const res = await transferOwnership(businessId, selectedNewOwner);
        if (res.error) alert(res.error);
        else {
            alert("Ownership transferred.");
            window.location.reload();
        }
    };

    const handleRemoveUser = async (targetId: string, targetProfileId: string | null) => {
        const isMe = targetProfileId === currentUser?.id;

        if (isMe) {
            if (members.length === 1) {
                // 1. You are the LAST user. Trigger complete Business Deletion.
                // We skip the native confirm() because the Modal forces email typing anyway.
                setIsDeletingAccount(true);
                setShowDeleteBusinessModal(true);
                return;
            } else if (isOwner) {
                // 2. You are the Owner, but others exist. Force Ownership Transfer.
                setShowTransferModal(true);
                return;
            }
        }

        // 3. Standard Logic: Removing someone else, OR a non-owner removing themselves
        const confirmMessage = targetProfileId
            ? (isMe ? "Are you sure you want to remove your access to this business?" : "Remove this user?")
            : "Cancel this invitation?";

        if (!confirm(confirmMessage)) return;

        const res = await removeTeamMember(businessId, targetId);

        if (res.error) alert(res.error);
        else {
            if (isMe) window.location.href = "/business";
            else fetchData();
        }
    };

    const handleDeleteBusiness = async () => {
        if (isDeletingAccount) {
            const res = await deleteUserAccount(businessId, deleteConfirmationEmail);
            if (res.error) alert(res.error);
            else window.location.href = "/";
        } else {
            const res = await deleteBusiness(businessId, deleteConfirmationEmail);
            if (res.error) alert(res.error);
            else window.location.href = "/business";
        }
    };

    const handleSaveBranding = async () => {
        setIsSavingBranding(true);
        setBrandingMessage({ type: '', text: '' });
        
        const { error } = await supabase
            .from('businesses')
            .update({ 
                description: description.trim() || null, 
                contact_email: contactEmail.trim() || null 
            })
            .eq('id', businessId);

        setIsSavingBranding(false);

        if (error) {
            setBrandingMessage({ type: 'error', text: error.message });
        } else {
            setBrandingMessage({ type: 'success', text: 'Company details updated successfully!' });
            setTimeout(() => setBrandingMessage({ type: '', text: '' }), 3000);
        }
    };

    if (loading) return <div className="p-12 text-center text-slate-400">Loading settings...</div>;

    return (
        <div className="w-full space-y-8 animate-in fade-in zoom-in-95 duration-300 pb-12">

            {/* 0. BRANDING SECTION */}
            <section>
                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <ImageIcon className="w-5 h-5" /> Branding
                </h2>
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
                    <LogoUploader
                        businessId={businessId}
                        currentLogo={currentLogo}
                        businessName={businessName}
                    />
                    
                    <div className="pt-6 border-t border-slate-100">
                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Company Description</label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    rows={1}
                                    placeholder="Tell your customers what makes your company great..."
                                    className="w-full p-3 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none text-slate-900"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Public Contact Email</label>
                                <input
                                    type="email"
                                    value={contactEmail}
                                    onChange={(e) => setContactEmail(e.target.value)}
                                    placeholder="support@company.com"
                                    className="w-full p-3 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:outline-none text-slate-900"
                                />
                            </div>
                        </div>
                        
                        <div className="mt-4 flex items-center gap-4">
                            <button
                                onClick={handleSaveBranding}
                                disabled={isSavingBranding}
                                className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg transition-colors text-sm disabled:opacity-50 flex items-center gap-2 shadow-sm"
                            >
                                {isSavingBranding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                                Save Details
                            </button>
                            {brandingMessage.text && (
                                <span className={`text-sm font-bold ${brandingMessage.type === 'error' ? 'text-red-600' : 'text-green-600'}`}>
                                    {brandingMessage.text}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* 👇 0.5 RECEIPT CONFIGURATION (PLACED HERE) */}
            <section className="pt-8 border-t border-slate-200">
                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <ReceiptText className="w-5 h-5" /> Receipt Configuration
                </h2>
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                    <div>
                        <h3 className="text-normal font-bold text-slate-900">Verification Rules</h3>
                        <p className="text-xs text-slate-500 mt-1 max-w-md">
                            Update these settings if you change your email provider or payment processor to ensure new customer receipts are verified correctly.
                        </p>
                    </div>
                    <button
                        onClick={() => setShowReceiptModal(true)}
                        className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-lg transition-colors shadow-sm text-sm whitespace-nowrap"
                    >
                        Update Config
                    </button>
                </div>
            </section>

            {/* 1. MY PROFILE */}
            <section>
                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <UserIcon className="w-5 h-5" /> My Profile
                </h2>
                <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                    <div>
                        <div className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-1">Current Email</div>
                        <div className="text-lg font-bold text-slate-900">{currentUser?.email}</div>
                    </div>
                    <button
                        onClick={() => setActionModalType('email')}
                        className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 font-bold rounded-lg transition-colors shadow-sm text-sm whitespace-nowrap"
                    >
                        Change My Email
                    </button>
                </div>
            </section>

            {/* ================= HIDDEN SEATS FEATURE ================= */}
            {false && (
                <>
                    {/* 2. OWNERSHIP (Owner Only) */}
                    {isOwner && activeMembers.length > 0 && (
                        <section>
                            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                                <Crown className="w-5 h-5 text-yellow-500" /> Ownership
                            </h2>
                            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
                                <p className="text-sm text-yellow-800 mb-4">
                                    Transfer ownership to another member. You will become an Editor.
                                </p>
                                <div className="flex gap-3">
                                    <select
                                        value={selectedNewOwner}
                                        onChange={(e) => setSelectedNewOwner(e.target.value)}
                                        className="flex-1 px-4 py-2 bg-white border border-yellow-300 rounded-lg text-sm text-slate-900 focus:outline-none"
                                    >
                                        <option value="">Select new owner...</option>
                                        {activeMembers.map(m => (
                                            <option key={m.id} value={m.profile_id}>{m.profiles?.email}</option>
                                        ))}
                                    </select>
                                    <button
                                        onClick={handleTransferOwnership}
                                        disabled={!selectedNewOwner}
                                        className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white font-bold rounded-lg disabled:opacity-50 transition-colors text-sm"
                                    >
                                        Transfer
                                    </button>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* 3. TEAM MEMBERS */}
                    <section className="pt-8 border-t border-slate-200">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                                <Users className="w-5 h-5" /> Team members
                            </h2>
                            <span className="text-normal font-bold text-slate-500">{usedSeats} / {isUnlimited ? "∞" : limit} Seats</span>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden mb-6">
                            {/* Invite Box */}
                            <form onSubmit={handleInvite} className="p-4 border-b border-slate-100 flex gap-3 bg-slate-50/50">
                                <div className="flex-1 relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                    <input
                                        type="email"
                                        required
                                        placeholder="colleague@company.com"
                                        value={inviteEmail}
                                        onChange={(e) => setInviteEmail(e.target.value)}
                                        className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
                                    />
                                </div>
                                <button
                                    disabled={isInviting || (!isUnlimited && usedSeats >= limit)}
                                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-bold rounded-lg transition-colors flex items-center gap-2"
                                >
                                    <Plus className="w-4 h-4" /> Invite
                                </button>
                            </form>

                            {error && <div className="p-3 bg-red-50 text-red-600 text-xs font-bold border-b border-red-100">{error}</div>}

                            {/* Member List */}
                            {members.map((member) => {
                                const isMe = member.profile_id === currentUser?.id;
                                const email = (isMe ? currentUser?.email : member.profiles?.email) || member.invite_email || "Unknown";
                                const displayName = email.split('@')[0];

                                return (
                                    <div key={member.id} className="p-4 flex items-center justify-between border-b border-slate-100 last:border-0 hover:bg-slate-50">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs ${member.status === 'active' ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-500"}`}>
                                                {email.charAt(0).toUpperCase()}
                                            </div>
                                            <div>
                                                <div className="font-bold text-slate-900 text-sm">
                                                    {displayName} {isMe && <span className="text-slate-400 font-normal">(You)</span>}
                                                </div>
                                                <div className="flex items-center gap-2 mt-0.5">
                                                    <span className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded border ${member.role === 'owner' ? "bg-amber-50 text-amber-600 border-amber-100" : "bg-slate-50 text-slate-500 border-slate-100"}`}>
                                                        {member.role}
                                                    </span>
                                                    {member.status === 'invited' && <span className="text-[10px] text-orange-500 flex items-center gap-1"><Clock className="w-3 h-3" /> Invited</span>}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Only allow removing OTHERS. Self-removal is now in Danger Zone. */}
                                        {isOwner && !isMe && (
                                            <button
                                                onClick={() => handleRemoveUser(member.id, member.profile_id)}
                                                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Remove User"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                </>
            )}
            {/* ================= END HIDDEN SEATS FEATURE ================= */}

            {/* 4. DELETE ACCOUNT */}
            <section className="pt-8 border-t border-slate-200">
                <h2 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Trash2 className="w-5 h-5" /> Delete Account or Business
                </h2>

                <div className="space-y-4">

                    {/* A. Leave Team - Visible to Everyone */}
                    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                        <div>
                            <h3 className="text-lg font-bold text-slate-900">Delete my account</h3>
                            <p className="text-sm text-red-700/80 mt-1">
                                Delete yourself from this business team, <strong>you will lose access to the dashboard.</strong>
                            </p>
                        </div>
                        <button
                            onClick={() => myMemberRecord && handleRemoveUser(myMemberRecord.id, myMemberRecord.profile_id)}
                            className="px-5 py-2 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors shadow-sm whitespace-nowrap text-sm"
                        >
                            Delete my account
                        </button>
                    </div>

                    {/* B. Delete Business (Owner Only) */}
                    {isOwner && (
                        <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">Delete Business</h3>
                                <p className="text-sm text-red-700/80 mt-1">
                                    Permanently delete this business page, all reviews, and data. <strong>This cannot be undone.</strong>
                                </p>
                            </div>
                            <button
                                onClick={() => setShowDeleteBusinessModal(true)}
                                className="px-5 py-2 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors shadow-sm whitespace-nowrap text-sm"
                            >
                                Delete Business
                            </button>
                        </div>
                    )}
                </div>
            </section>

            {/* --- MODALS --- */}

            {/* 1. Email Modal */}
            <ActionModal
                isOpen={!!actionModalType}
                type={actionModalType}
                onClose={() => setActionModalType(null)}
                onSubmit={handleEmailUpdate}
                isLoading={false}
            />

            {/* 2. Transfer Owner Modal (Forced when owner tries to leave) */}
            {showTransferModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl">
                        <h3 className="text-lg font-bold text-slate-900 mb-2">Transfer Required</h3>
                        <p className="text-slate-500 text-sm mb-4">Select a new owner before leaving.</p>
                        <select
                            className="w-full p-3 border border-slate-200 rounded-xl mb-4 text-sm"
                            onChange={(e) => setSelectedNewOwner(e.target.value)}
                        >
                            <option value="">Select new owner...</option>
                            {activeMembers.map(m => <option key={m.id} value={m.profile_id}>{m.profiles?.email}</option>)}
                        </select>
                        <div className="flex gap-3">
                            <button onClick={() => setShowTransferModal(false)} className="flex-1 py-2 text-slate-600 font-bold text-sm">Cancel</button>
                            <button
                                onClick={async () => {
                                    if (!selectedNewOwner) return;
                                    await transferOwnership(businessId, selectedNewOwner);
                                    // After transfer, proceed to remove self (which is currentUser.id)
                                    // We need to find the ID of the current user again or pass it
                                    if (myMemberRecord) {
                                        await removeTeamMember(businessId, myMemberRecord.id);
                                        window.location.href = "/business";
                                    }
                                }}
                                disabled={!selectedNewOwner}
                                className="flex-1 py-2 bg-indigo-600 text-white font-bold rounded-xl disabled:opacity-50 text-sm"
                            >
                                Transfer & Leave
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* 3. Delete Business Modal */}
            {showDeleteBusinessModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-2xl border-2 border-red-100">
                        <h3 className="text-xl font-bold text-red-600 mb-2">
                            {isDeletingAccount ? "Delete Account & Business?" : "Delete Business?"}
                        </h3>
                        <p className="text-slate-500 text-sm mb-6">
                            Type your email <strong>{currentUser?.email}</strong> to confirm deletion.
                        </p>
                        <input
                            type="text"
                            placeholder={currentUser?.email}
                            value={deleteConfirmationEmail}
                            onChange={(e) => setDeleteConfirmationEmail(e.target.value)}
                            className="w-full p-3 border border-slate-200 rounded-xl mb-4 focus:ring-2 text-slate-900 focus:ring-red-500 outline-none"
                        />
                        <div className="flex gap-3">
                            <button onClick={() => setShowDeleteBusinessModal(false)} className="flex-1 py-3 bg-slate-100 text-slate-700 font-bold rounded-xl text-sm">Cancel</button>
                            <button
                                onClick={handleDeleteBusiness}
                                disabled={deleteConfirmationEmail !== currentUser?.email}
                                className="flex-1 py-3 bg-red-600 text-white font-bold rounded-xl disabled:opacity-50 hover:bg-red-700 transition-colors text-sm"
                            >
                                Delete Forever
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Receipt Modal */}
            <UpdateReceiptModal
                isOpen={showReceiptModal}
                onClose={() => setShowReceiptModal(false)}
                businessId={businessId}
            />
        </div>
    );
}