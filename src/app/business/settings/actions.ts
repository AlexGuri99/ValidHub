"use server";

import { createClient } from "@/utils/supabase/server";
import { revalidatePath } from "next/cache";
import { createClient as createAdminClient } from "@supabase/supabase-js";

// 1. Transfer Ownership
export async function transferOwnership(businessId: string, newOwnerProfileId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  // Check if current user is owner
  const { data: currentAdmin } = await supabase
    .from('business_admins')
    .select('role')
    .eq('business_id', businessId)
    .eq('profile_id', user.id)
    .single();

  if (currentAdmin?.role !== 'owner') {
    return { error: "Only the owner can transfer ownership." };
  }

  // 1. Demote current owner to editor
  const { error: demoteError } = await supabase
    .from('business_admins')
    .update({ role: 'editor' })
    .eq('business_id', businessId)
    .eq('profile_id', user.id);

  if (demoteError) return { error: "Failed to update your role." };

  // 2. Promote new owner
  const { error: promoteError } = await supabase
    .from('business_admins')
    .update({ role: 'owner' })
    .eq('business_id', businessId)
    .eq('profile_id', newOwnerProfileId);

  if (promoteError) {
    // Rollback (try to make current user owner again)
    await supabase.from('business_admins').update({ role: 'owner' }).eq('business_id', businessId).eq('profile_id', user.id);
    return { error: "Failed to promote new owner. Changes reverted." };
  }

  revalidatePath('/business');
  return { success: true };
}

// 2. Remove Member (Self or Other)
export async function removeTeamMember(businessId: string, adminId: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  // 1. Get the target record to verify what we are deleting
  const { data: targetAdmin, error: fetchError } = await supabase
    .from('business_admins')
    .select('profile_id, role')
    .eq('id', adminId) // Use the unique row ID
    .eq('business_id', businessId)
    .single();

  if (fetchError || !targetAdmin) return { error: "Member not found." };

  // 2. Get Current User's Role
  const { data: currentUserAdmin } = await supabase
    .from('business_admins')
    .select('role')
    .eq('business_id', businessId)
    .eq('profile_id', user.id)
    .single();

  const isSelf = targetAdmin.profile_id === user.id;
  const isOwner = currentUserAdmin?.role === 'owner';

  // Permissions Check
  if (!isSelf && !isOwner) {
    return { error: "You do not have permission to remove this user." };
  }

  // Prevent Owner from leaving without transferring
  if (isSelf && isOwner) {
     const { count } = await supabase.from('business_admins').select('*', { count: 'exact', head: true }).eq('business_id', businessId);
     if (count && count > 1) {
         return { error: "Owners must transfer ownership before leaving the team." };
     }
  }

  // Delete by Row ID (Safe for invites AND active users)
  const { error } = await supabase
    .from('business_admins')
    .delete()
    .eq('id', adminId);

  if (error) return { error: error.message };

  revalidatePath('/business');
  return { success: true };
}

// 3. Delete Business
export async function deleteBusiness(businessId: string, confirmEmail: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  if (user.email !== confirmEmail) {
      return { error: "Email verification failed." };
  }

  const { data: admin } = await supabase
    .from('business_admins')
    .select('role')
    .eq('business_id', businessId)
    .eq('profile_id', user.id)
    .single();

  if (admin?.role !== 'owner') return { error: "Only the owner can delete the business." };

  // Delete Business
  const { error } = await supabase
    .from('businesses')
    .delete()
    .eq('id', businessId);

  if (error) return { error: error.message };

  return { success: true };
}

export async function updateBusinessLogo(businessId: string, formData: FormData) {
  const supabase = await createClient();
  
  // 1. Auth Check
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "Unauthorized" };

  // 2. Permission Check (Verify user is owner/admin of this business)
  const { data: admin } = await supabase
    .from('business_admins')
    .select('role')
    .eq('business_id', businessId)
    .eq('profile_id', user.id)
    .single();

  if (!admin) return { error: "Permission denied." };

  // 3. File Validation
  const file = formData.get('logo') as File;
  if (!file) return { error: "No file uploaded." };

  if (file.size > 2 * 1024 * 1024) { // 2MB Limit
    return { error: "File size must be under 2MB." };
  }

  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    return { error: "Only JPG, PNG, and WebP formats are allowed." };
  }

  // 4. Upload to Supabase Storage
  // Create a unique path: businessId/timestamp-filename
  const fileExt = file.name.split('.').pop();
  const filePath = `${businessId}/${Date.now()}.${fileExt}`;

  const { error: uploadError } = await supabase
    .storage
    .from('business-logos')
    .upload(filePath, file);

  if (uploadError) {
    console.error("Upload Error:", uploadError);
    return { error: "Failed to upload image." };
  }

  // 5. Get Public URL
  const { data: { publicUrl } } = supabase
    .storage
    .from('business-logos')
    .getPublicUrl(filePath);

  // 6. Update Business Record
  const { error: dbError } = await supabase
    .from('businesses')
    .update({ logo: publicUrl })
    .eq('id', businessId);

  if (dbError) return { error: "Failed to update business profile." };

  revalidatePath('/business');
  return { success: true, logoUrl: publicUrl };
}

export async function updateReceiptSettings(businessId: string, formData: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return { error: "Unauthorized" };

  // 1. Verify Permissions (Owner/Admin)
  const { data: admin } = await supabase
    .from('business_admins')
    .select('role')
    .eq('business_id', businessId)
    .eq('profile_id', user.id)
    .single();

  if (!admin) return { error: "Permission denied." };

  // 2. Extract Data
  const receipt_sender_domain = formData.get("receipt_sender_domain") as string;
  const dkim_selector = formData.get("dkim_selector") as string;
  const receipt_identifier_string = formData.get("receipt_identifier_string") as string;
  const stripe_merchant_id = formData.get("stripe_merchant_id") as string;
  const paypal_merchant_email = formData.get("paypal_merchant_email") as string;

  // 3. Update Database
  const { error } = await supabase
    .from('businesses')
    .update({
      receipt_sender_domain: receipt_sender_domain || null,
      dkim_selector: dkim_selector || null,
      receipt_identifier_string: receipt_identifier_string || null,
      stripe_merchant_id: stripe_merchant_id || null,
      paypal_merchant_email: paypal_merchant_email || null,
    })
    .eq('id', businessId);

  if (error) return { error: error.message };

  // Revalidate to ensure the "Write Review" modal gets new settings immediately
  revalidatePath('/business'); 
  revalidatePath('/company/[slug]', 'page'); 

  return { success: true };
}

export async function deleteUserAccount(businessId: string, confirmEmail: string) {
    const supabase = await createClient(); // Your standard server client
    const { data: { user } } = await supabase.auth.getUser();

    if (!user || user.email !== confirmEmail) {
        return { error: "Email confirmation does not match." };
    }

    // 1. Delete the business first (to clean up reviews, subscriptions, etc.)
    const { error: busError } = await supabase
        .from("businesses")
        .delete()
        .eq("id", businessId);

    if (busError) return { error: "Failed to delete business data." };

    // 2. Use the Service Role Key to delete the user entirely
    const supabaseAdmin = createAdminClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        { auth: { autoRefreshToken: false, persistSession: false } }
    );

    // Deleting from auth.users will automatically CASCADE 
    // and delete their row in public.profiles and business_admins
    const { error: userError } = await supabaseAdmin.auth.admin.deleteUser(user.id);

    if (userError) {
        console.error("Failed to delete user auth:", userError);
        return { error: "Business deleted, but failed to wipe user profile." };
    }

    return { success: true };
}