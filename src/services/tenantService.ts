// src/services/tenantService.ts
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export type RestaurantRole =
  | 'owner'
  | 'manager'
  | 'cashier'
  | 'waiter'
  | 'kitchen'
  | 'accountant';

export interface TenantAccess {
  membershipId: string;
  restaurantId: string;
  restaurantName: string;
  branchId: string | null;
  branchName: string | null;
  role: RestaurantRole;
}

function isUuid(value?: string | null) {
  return Boolean(
    value &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        value
      )
  );
}


function oneRelation<T extends Record<string, any>>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) {
    return value[0] || null;
  }

  return value || null;
}

function normalizeInviteCode(value: string) {
  return String(value || '')
    .trim()
    .toUpperCase()
    .replace(/\s+/g, '');
}

function createInviteCode(role: string) {
  const prefix = role.slice(0, 3).toUpperCase();
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `${prefix}-${random}`;
}

export async function getUserProfile(userId: string) {
  if (!isSupabaseConfigured) {
    return null;
  }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

export async function getDefaultBranch(restaurantId: string) {
  if (!isSupabaseConfigured) {
    return null;
  }

  const { data, error } = await supabase
    .from('branches')
    .select('*')
    .eq('restaurant_id', restaurantId)
    .limit(1)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}

function mapMember(row: any): TenantAccess {
  const restaurant = oneRelation(row.restaurants || row.restaurant);
  const branch = oneRelation(row.branches || row.branch);

  return {
    membershipId: row.id,
    restaurantId: row.restaurant_id,
    restaurantName: restaurant?.name || 'Restaurant',
    branchId: row.branch_id || branch?.id || null,
    branchName: branch?.name || null,
    role: (row.role || 'waiter') as RestaurantRole,
  };
}

async function getAccessFromRestaurantMembers(userId: string) {
  const { data, error } = await supabase
    .from('restaurant_members')
    .select(
      `
      id,
      restaurant_id,
      branch_id,
      role,
      status,
      restaurants (
        id,
        name,
        currency,
        tax_rate,
        tax_percent,
        logo_url,
        onboarding_step
      ),
      branches (
        id,
        name
      )
    `
    )
    .eq('user_id', userId)
    .eq('status', 'active')
    .order('created_at', { ascending: true });

  if (error) {
    console.log('restaurant_members access error:', error.message);
    return [];
  }

  return (data || []).map(mapMember);
}

async function getAccessFromOldRestaurantStaff(userId: string) {
  const { data, error } = await supabase
    .from('restaurant_staff')
    .select(
      `
      id,
      restaurant_id,
      role,
      is_active,
      restaurants (
        id,
        name,
        currency,
        tax_rate,
        tax_percent,
        logo_url,
        onboarding_step
      )
    `
    )
    .eq('user_id', userId)
    .eq('is_active', true)
    .order('created_at', { ascending: true });

  if (error) {
    console.log('restaurant_staff fallback access error:', error.message);
    return [];
  }

  const mapped: TenantAccess[] = [];

  for (const row of data || []) {
    const branch = await getDefaultBranch(row.restaurant_id);

    mapped.push({
      membershipId: row.id,
      restaurantId: row.restaurant_id,
      restaurantName: oneRelation(row.restaurants)?.name || 'Restaurant',
      branchId: branch?.id || null,
      branchName: branch?.name || null,
      role: (row.role || 'waiter') as RestaurantRole,
    });
  }

  return mapped;
}

async function getAccessFromRestaurantOwner(userId: string) {
  const { data, error } = await supabase
    .from('restaurants')
    .select('id, name, owner_id, currency, tax_rate, tax_percent')
    .eq('owner_id', userId)
    .order('created_at', { ascending: true });

  if (error) {
    console.log('restaurant owner fallback access error:', error.message);
    return [];
  }

  const mapped: TenantAccess[] = [];

  for (const restaurant of data || []) {
    const branch = await getDefaultBranch(restaurant.id);

    mapped.push({
      membershipId: `owner_${restaurant.id}`,
      restaurantId: restaurant.id,
      restaurantName: restaurant?.name || 'Restaurant',
      branchId: branch?.id || null,
      branchName: branch?.name || null,
      role: 'owner',
    });
  }

  return mapped;
}

export async function getUserTenantAccess(userId: string): Promise<TenantAccess[]> {
  if (!isSupabaseConfigured || !userId || !isUuid(userId)) {
    return [];
  }

  const memberAccess = await getAccessFromRestaurantMembers(userId);

  if (memberAccess.length > 0) {
    return memberAccess;
  }

  const oldStaffAccess = await getAccessFromOldRestaurantStaff(userId);

  if (oldStaffAccess.length > 0) {
    return oldStaffAccess;
  }

  return getAccessFromRestaurantOwner(userId);
}

export async function getTenantContext(userId: string) {
  const access = await getUserTenantAccess(userId);
  const firstAccess = access[0];

  if (!firstAccess) {
    return null;
  }

  return {
    restaurant: {
      id: firstAccess.restaurantId,
      name: firstAccess.restaurantName,
    },
    restaurantId: firstAccess.restaurantId,
    branch: firstAccess.branchId
      ? {
          id: firstAccess.branchId,
          name: firstAccess.branchName,
        }
      : null,
    branchId: firstAccess.branchId,
    role: firstAccess.role,
  };
}


export async function getOwnedRestaurantForUser(userId: string) {
  if (!isSupabaseConfigured || !isUuid(userId)) {
    return null;
  }

  const { data: directOwnerRestaurant, error: directOwnerError } = await supabase
    .from('restaurants')
    .select('id, name, owner_id, status, created_at')
    .eq('owner_id', userId)
    .neq('status', 'deleted')
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (directOwnerError) {
    console.log('Owner restaurant check failed:', directOwnerError.message);
  }

  if (directOwnerRestaurant) {
    return directOwnerRestaurant;
  }

  const { data: ownerMembership, error: memberError } = await supabase
    .from('restaurant_members')
    .select(
      `
      id,
      restaurant_id,
      role,
      status,
      restaurants (
        id,
        name,
        owner_id,
        status,
        created_at
      )
    `
    )
    .eq('user_id', userId)
    .eq('role', 'owner')
    .eq('status', 'active')
    .order('created_at', { ascending: true })
    .limit(1)
    .maybeSingle();

  if (memberError) {
    console.log('Owner membership check failed:', memberError.message);
  }

  const restaurant = oneRelation(ownerMembership?.restaurants);

  return restaurant || null;
}

export async function createRestaurantForOwner(params: {
  userId: string;
  fullName?: string;
  restaurantName: string;
}) {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Supabase is not configured. Add EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY in your .env file, then restart Expo.'
    );
  }

  const { userId, fullName, restaurantName } = params;
  const cleanRestaurantName = restaurantName.trim();

  if (!cleanRestaurantName) {
    throw new Error('Restaurant name is required.');
  }

  const safeOwnerId = isUuid(userId) ? userId : null;

  if (!safeOwnerId) {
    throw new Error('Real Supabase Google auth is required to create a restaurant.');
  }

  const existingOwnedRestaurant = await getOwnedRestaurantForUser(safeOwnerId);

  if (existingOwnedRestaurant?.id) {
    throw new Error(
      `This account already owns ${existingOwnedRestaurant.name || 'a restaurant'}. One owner account can create only one restaurant on this SaaS plan.`
    );
  }

  const { data: restaurant, error: restaurantError } = await supabase
    .from('restaurants')
    .insert({
      name: cleanRestaurantName,
      owner_id: safeOwnerId,
      currency: 'USD',
      tax_rate: 0,
      tax_percent: 0,
      onboarding_step: 'completed',
    })
    .select()
    .single();

  if (restaurantError) {
    if (restaurantError.code === '23505') {
      throw new Error('This account already owns a restaurant. One owner account can create only one restaurant on this SaaS plan.');
    }

    throw restaurantError;
  }

  const { data: branch, error: branchError } = await supabase
    .from('branches')
    .insert({
      restaurant_id: restaurant.id,
      name: 'Main Branch',
    })
    .select()
    .single();

  if (branchError) {
    throw branchError;
  }

  await supabase
    .from('restaurants')
    .update({ default_branch_id: branch.id })
    .eq('id', restaurant.id);

  if (safeOwnerId) {
    const { error: profileError } = await supabase.from('profiles').upsert({
      id: safeOwnerId,
      full_name: fullName || 'Owner',
      role: 'owner',
      restaurant_id: restaurant.id,
    });

    if (profileError) {
      console.log('Profile upsert error:', profileError.message);
    }

    const { error: memberError } = await supabase
      .from('restaurant_members')
      .upsert(
        {
          restaurant_id: restaurant.id,
          branch_id: branch.id,
          user_id: safeOwnerId,
          role: 'owner',
          status: 'active',
        },
        {
          onConflict: 'restaurant_id,user_id',
        }
      );

    if (memberError) {
      console.log('restaurant_members insert error:', memberError.message);
    }

    const { error: oldStaffError } = await supabase
      .from('restaurant_staff')
      .insert({
        restaurant_id: restaurant.id,
        user_id: safeOwnerId,
        role: 'owner',
        is_active: true,
      });

    if (oldStaffError) {
      console.log('restaurant_staff legacy insert error:', oldStaffError.message);
    }
  }

  await supabase.from('settings').insert([
    {
      restaurant_id: restaurant.id,
      key: 'currency',
      value: {
        currency: 'USD',
        symbol: '$',
      },
    },
    {
      restaurant_id: restaurant.id,
      key: 'tax',
      value: {
        tax_percent: 0,
      },
    },
  ]);

  return {
    restaurant,
    branch,
  };
}

export async function createStaffInvite(params: {
  restaurantId: string;
  branchId?: string | null;
  role: RestaurantRole;
  invitedEmail?: string;
  createdBy: string;
}) {
  const inviteCode = createInviteCode(params.role);

  if (!isSupabaseConfigured || !isUuid(params.createdBy)) {
    return {
      id: `local_invite_${Date.now()}`,
      invite_code: inviteCode,
      role: params.role,
      restaurant_id: params.restaurantId,
      branch_id: params.branchId || null,
    };
  }

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  const { data, error } = await supabase
    .from('restaurant_invites')
    .insert({
      restaurant_id: params.restaurantId,
      branch_id: params.branchId || null,
      role: params.role,
      invite_code: inviteCode,
      invited_email: params.invitedEmail || null,
      status: 'active',
      expires_at: expiresAt.toISOString(),
      created_by: params.createdBy,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function joinRestaurantWithInviteCode(params: {
  userId: string;
  inviteCode: string;
}) {
  if (!isSupabaseConfigured || !isUuid(params.userId)) {
    throw new Error('Real Google auth and Supabase are required to join by invite.');
  }

  const inviteCode = normalizeInviteCode(params.inviteCode);

  if (!inviteCode) {
    throw new Error('Invite code is required.');
  }

  const { data: invite, error: inviteError } = await supabase
    .from('restaurant_invites')
    .select(
      `
      id,
      restaurant_id,
      branch_id,
      role,
      invite_code,
      status,
      expires_at,
      restaurants (
        id,
        name
      ),
      branches (
        id,
        name
      )
    `
    )
    .eq('invite_code', inviteCode)
    .eq('status', 'active')
    .maybeSingle();

  if (inviteError) {
    throw inviteError;
  }

  if (!invite) {
    throw new Error('Invalid or expired invite code.');
  }

  if (invite.expires_at && new Date(invite.expires_at).getTime() < Date.now()) {
    throw new Error('This invite code has expired.');
  }

  const { data: membership, error: memberError } = await supabase
    .from('restaurant_members')
    .upsert(
      {
        restaurant_id: invite.restaurant_id,
        branch_id: invite.branch_id,
        user_id: params.userId,
        role: invite.role,
        status: 'active',
      },
      {
        onConflict: 'restaurant_id,user_id',
      }
    )
    .select()
    .single();

  if (memberError) {
    throw memberError;
  }

  await supabase
    .from('restaurant_invites')
    .update({
      status: 'used',
      used_by: params.userId,
      used_at: new Date().toISOString(),
    })
    .eq('id', invite.id);

  return {
    membership,
    access: {
      membershipId: membership.id,
      restaurantId: invite.restaurant_id,
      restaurantName: oneRelation(invite.restaurants)?.name || 'Restaurant',
      branchId: invite.branch_id || null,
      branchName: oneRelation(invite.branches)?.name || null,
      role: invite.role as RestaurantRole,
    } as TenantAccess,
  };
}
