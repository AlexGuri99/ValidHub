"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/utils/supabase/client";
import { Trash2, Mail, CheckCircle, Clock, Plus } from "lucide-react";

interface Props {
    businessId: string;
    planTier: string;
}

interface TeamMember {
    id: string;
    profile_id: string | null;
    role: string;
    status: 'active' | 'invited';
    invite_email: string | null;
    profiles?: {
        email: string;
    } | null;
}

export default function SeatsSettings({ businessId, planTier }: Props) {
    const [members, setMembers] = useState<TeamMember[]>([]);
    const [loading, setLoading] = useState(true);
    const [inviteEmail, setInviteEmail] = useState("");
    const [isInviting, setIsInviting] = useState(false);
    const [error, setError] = useState("");

    const supabase = createClient();

    // Define Limits based on plan
    const SEAT_LIMITS: Record<string, number> = {
        free: 3,
        pro: 9,
        advanced: 999999
    };

    const limit = SEAT_LIMITS[planTier] || 3;
    const usedSeats = members.length;
    const seatsLeft = limit - usedSeats;
    const isUnlimited = limit > 1000;

    const fetchMembers = async () => {
        try {
            const { data, error } = await supabase
                .from('business_admins')
                .select(`
          id, 
          profile_id, 
          role, 
          status, 
          invite_email,
          profiles ( email )
        `)
                .eq('business_id', businessId);

            if (error) {
                console.error("Supabase Error Details:", error);
                throw new Error(error.message);
            }

            // @ts-ignore
            setMembers(data || []);
        } catch (err: any) {
            console.error("Fetch Error:", err);
            setError(err.message || "Failed to load team members. Check console for details.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMembers();
    }, [businessId]);

    const handleInvite = async (e: React.FormEvent) => {
        e.preventDefault();
        setError("");
        setIsInviting(true);

        // Normalize email for comparison
        const targetEmail = inviteEmail.trim().toLowerCase();

        // 1. Check Limits
        if (usedSeats >= limit) {
            setError(`Upgrade your plan to add more seats. Limit is ${limit}.`);
            setIsInviting(false);
            return;
        }

        // 2. Check for Duplicates (New Code)
        const isDuplicate = members.some(member => {
            const activeEmail = member.profiles?.email?.toLowerCase();
            const invitedEmail = member.invite_email?.toLowerCase();
            return activeEmail === targetEmail || invitedEmail === targetEmail;
        });

        if (isDuplicate) {
            setError("This user is already part of the team or has been invited.");
            setIsInviting(false);
            return;
        }

        try {
            const { error } = await supabase
                .from('business_admins')
                .insert({
                    business_id: businessId,
                    invite_email: targetEmail, // Use the trimmed email
                    role: 'editor',
                    status: 'invited'
                });

            if (error) throw error;

            setInviteEmail("");
            fetchMembers(); // Refresh list
        } catch (err: any) {
            setError(err.message || "Failed to invite user");
        } finally {
            setIsInviting(false);
        }
    };

    const handleRemove = async (adminId: string) => {
        if (!confirm("Are you sure you want to remove this user?")) return;
        try {
            const { error } = await supabase
                .from('business_admins')
                .delete()
                .eq('id', adminId);

            if (error) throw error;
            fetchMembers();
        } catch (err: any) {
            setError(err.message);
        }
    };

    if (loading) return <div className="p-12 text-center text-slate-400">Loading seats...</div>;

    return (
        <div className="max-w animate-in fade-in zoom-in-95 duration-300">
            <div className="mb-8">
                <h2 className="text-xl font-bold text-slate-900 mb-2">Seats</h2>
                <p className="text-slate-500">Manage who has access to this business dashboard.</p>
            </div>

            {/* Seat Usage Card */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 mb-8 shadow-sm">
                <div className="flex justify-between items-center">
                    <div>
                        <div className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-1">
                            {planTier} Plan Limits
                        </div>
                        <div className="text-2xl font-bold text-slate-900">
                            {usedSeats} / {isUnlimited ? "Unlimited" : limit} Seats Used
                        </div>
                    </div>
                </div>
            </div>

            {/* Invite Form */}
            <form onSubmit={handleInvite} className="flex gap-3 mb-8">
                <div className="flex-1 relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input
                        type="email"
                        required
                        placeholder="colleague@company.com"
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-white border border-slate-200 rounded-xl focus:border-indigo-500 focus:outline-none"
                    />
                </div>
                <button
                    type="submit"
                    disabled={isInviting || (!isUnlimited && usedSeats >= limit)}
                    className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all flex items-center gap-2"
                >
                    <Plus className="w-5 h-5" />
                    Invite
                </button>
            </form>

            {/* ERROR MESSAGE DISPLAY */}
            {error && (
                <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 text-sm font-medium">
                    Error: {error}
                </div>
            )}

            {/* Members List */}
            <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
                {members.map((member) => {
                    // Determine display email (Handle invites where profiles is null)
                    const displayEmail = member.profiles?.email || member.invite_email || "Unknown";
                    const isOwner = member.role === 'owner';

                    return (
                        <div key={member.id} className="p-4 flex items-center justify-between border-b border-slate-100 last:border-0 hover:bg-slate-50 transition-colors">
                            <div className="flex items-center gap-4">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${member.status === 'active' ? "bg-indigo-100 text-indigo-700" : "bg-slate-100 text-slate-500"
                                    }`}>
                                    {displayEmail.charAt(0).toUpperCase()}
                                </div>
                                <div>
                                    <div className="font-bold text-slate-900 text-sm">{displayEmail}</div>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <span className={`text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${isOwner
                                                ? "bg-amber-50 text-amber-600 border-amber-100"
                                                : "bg-slate-50 text-slate-500 border-slate-100"
                                            }`}>
                                            {member.role}
                                        </span>
                                        {member.status === 'invited' && (
                                            <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-orange-500">
                                                <Clock className="w-3 h-3" /> Invited
                                            </span>
                                        )}
                                        {member.status === 'active' && (
                                            <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-600">
                                                <CheckCircle className="w-3 h-3" /> Active
                                            </span>
                                        )}
                                    </div>
                                </div>
                            </div>
                            {!isOwner && (
                                <button
                                    onClick={() => handleRemove(member.id)}
                                    className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            )}
                        </div>
                    );
                })}

                {members.length === 0 && !loading && (
                    <div className="p-8 text-center text-slate-400">No members found.</div>
                )}
            </div>
        </div>
    );
}