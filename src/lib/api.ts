// API layer — all database interactions for the Telegram Mini App

import { supabase } from "@/integrations/supabase/client";

// ─── User ───────────────────────────────────────────────
export async function getOrCreateUser(telegramId: string, username: string, displayName: string, referredBy?: string | null) {
  // Check if user exists
  const { data: existing } = await supabase
    .from("users")
    .select("*")
    .eq("telegram_id", telegramId)
    .maybeSingle();

  if (existing) return existing;

  // Create new user
  const { data: newUser, error } = await supabase
    .from("users")
    .insert({
      telegram_id: telegramId,
      username,
      display_name: displayName,
      referred_by: referredBy || null,
    })
    .select()
    .single();

  if (error) throw error;
  return newUser;
}

export async function getUser(telegramId: string) {
  const { data } = await supabase
    .from("users")
    .select("*")
    .eq("telegram_id", telegramId)
    .maybeSingle();
  return data;
}

export async function updateUserTokens(userId: string, amount: number) {
  const { data: user } = await supabase.from("users").select("tokens").eq("id", userId).single();
  if (!user) return;

  const { error } = await supabase
    .from("users")
    .update({ tokens: Number(user.tokens) + amount })
    .eq("id", userId);
  if (error) throw error;
}

export async function setUserChannelJoined(userId: string) {
  await supabase.from("users").update({ joined_channel: true }).eq("id", userId);
}

// ─── Mining ─────────────────────────────────────────────
export async function getActiveMining(userId: string) {
  const { data } = await supabase
    .from("mining_sessions")
    .select("*")
    .eq("user_id", userId)
    .eq("claimed", false)
    .order("started_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data;
}

export async function startMining(userId: string) {
  const now = new Date();
  const endsAt = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  const { data, error } = await supabase
    .from("mining_sessions")
    .insert({
      user_id: userId,
      started_at: now.toISOString(),
      ends_at: endsAt.toISOString(),
      tokens_earned: 10,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function claimMining(userId: string, sessionId: string, tokensEarned: number) {
  // Mark as claimed
  await supabase.from("mining_sessions").update({ claimed: true }).eq("id", sessionId);

  // Add tokens to user
  await updateUserTokens(userId, tokensEarned);

  // Handle referral commission
  const { data: user } = await supabase.from("users").select("referred_by").eq("id", userId).single();
  if (user?.referred_by) {
    const { data: referrer } = await supabase
      .from("users")
      .select("id")
      .eq("username", user.referred_by)
      .maybeSingle();

    if (referrer) {
      const commission = tokensEarned * 0.03;
      await updateUserTokens(referrer.id, commission);
      await supabase.from("referral_earnings").insert({
        referrer_id: referrer.id,
        referred_id: userId,
        amount: commission,
        source: "mining",
      });
    }
  }
}

// ─── Tasks ──────────────────────────────────────────────
export async function getActiveTasks() {
  const { data } = await supabase
    .from("tasks")
    .select("*")
    .eq("active", true)
    .order("created_at", { ascending: false });
  return data || [];
}

export async function getUserCompletedTasks(userId: string) {
  const { data } = await supabase
    .from("user_tasks")
    .select("task_id")
    .eq("user_id", userId);
  return (data || []).map((t) => t.task_id);
}

export async function completeTask(userId: string, taskId: string, reward: number) {
  const { error } = await supabase.from("user_tasks").insert({ user_id: userId, task_id: taskId });
  if (error) throw error;

  await updateUserTokens(userId, reward);

  // Referral commission on task reward
  const { data: user } = await supabase.from("users").select("referred_by").eq("id", userId).single();
  if (user?.referred_by) {
    const { data: referrer } = await supabase
      .from("users")
      .select("id")
      .eq("username", user.referred_by)
      .maybeSingle();

    if (referrer) {
      const commission = reward * 0.03;
      await updateUserTokens(referrer.id, commission);
      await supabase.from("referral_earnings").insert({
        referrer_id: referrer.id,
        referred_id: userId,
        amount: commission,
        source: "task",
      });
    }
  }
}

// ─── Referrals ──────────────────────────────────────────
export async function getReferralCount(username: string) {
  const { data } = await supabase
    .from("users")
    .select("id")
    .eq("referred_by", username);
  return data?.length || 0;
}

export async function getReferralEarnings(userId: string) {
  const { data } = await supabase
    .from("referral_earnings")
    .select("amount")
    .eq("referrer_id", userId);
  return (data || []).reduce((sum, e) => sum + Number(e.amount), 0);
}
