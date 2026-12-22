import { User } from "@/types/auth";
import { supabase, isSupabaseConfigured } from "@/lib/supabase/client";
import { shopService, isDemoShop } from "./shopService";

const LOCAL_STORAGE_USER_KEY = "sellora_auth_user";
const LOCAL_STORAGE_SESSION_KEY = "sellora_auth_session";
const LOCAL_STORAGE_ACCOUNTS_KEY = "sellora_registered_accounts";

export interface LocalAccount {
  id: string;
  email: string;
  password: string;
  name: string;
  shopId: string;
  createdAt: string;
}

export const DEMO_USERS: Record<string, User> = {
  "shop-ravi-stores": {
    id: "usr-ravi-001",
    email: "ravi@ravistores.in",
    name: "Ravi Kumar",
    shopId: "shop-ravi-stores",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  "shop-kumar-mart": {
    id: "usr-kumar-002",
    email: "suresh@kumarmart.in",
    name: "Suresh Kumar",
    shopId: "shop-kumar-mart",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    createdAt: "2026-01-15T00:00:00.000Z",
  },
  "shop-fresh-point": {
    id: "usr-deepak-003",
    email: "deepak@freshpoint.in",
    name: "Deepak Patel",
    shopId: "shop-fresh-point",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    createdAt: "2026-02-01T00:00:00.000Z",
  },
};

export const DEMO_USER: User = DEMO_USERS["shop-ravi-stores"];

const VALID_DEMO_PASSWORDS = ["sellora123", "demo123", "ravi123"];

function findLocalAccountByEmail(
  accounts: Record<string, LocalAccount>,
  cleanEmail: string
): LocalAccount | undefined {
  if (accounts[cleanEmail]) return accounts[cleanEmail];

  // Match if the merchant updated their store contact email during onboarding/settings
  const matchedShop = shopService
    .getAllShops()
    .find((s) => !isDemoShop(s.id) && s.email?.trim().toLowerCase() === cleanEmail);
  if (matchedShop) {
    return Object.values(accounts).find((acc) => acc.shopId === matchedShop.id);
  }
  return undefined;
}

export const authService = {
  isSupabaseConnected(): boolean {
    return isSupabaseConfigured;
  },

  getLocalAccounts(): Record<string, LocalAccount> {
    if (typeof window === "undefined") return {};
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_ACCOUNTS_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  },

  saveLocalAccounts(accounts: Record<string, LocalAccount>): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(LOCAL_STORAGE_ACCOUNTS_KEY, JSON.stringify(accounts));
  },

  async signUp(
    email: string,
    password: string,
    name: string,
    shopName?: string
  ): Promise<{ user: User | null; error: Error | null; info?: string }> {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password.trim();
    const cleanName = name.trim() || cleanEmail.split("@")[0];

    if (!cleanEmail || !cleanEmail.includes("@")) {
      return { user: null, error: new Error("Please enter a valid email address.") };
    }
    if (cleanPass.length < 6) {
      return { user: null, error: new Error("Password must be at least 6 characters.") };
    }

    const isDemoEmail = Object.values(DEMO_USERS).some(
      (d) => d.email.toLowerCase() === cleanEmail
    );
    if (isDemoEmail) {
      return {
        user: null,
        error: new Error("This email belongs to a demo store. Use a different email or click Quick Demo Account."),
      };
    }

    const resolvedShopName = shopName?.trim() || `${cleanName}'s Store`;
    const proposedShopId = `shop-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password: cleanPass,
          options: {
            data: { full_name: cleanName, shop_id: proposedShopId, shop_name: resolvedShopName },
          },
        });
        if (error) {
          const lowerMsg = error.message.toLowerCase();
          if (
            lowerMsg.includes("fetch") ||
            lowerMsg.includes("network") ||
            lowerMsg.includes("paused") ||
            lowerMsg.includes("inactive") ||
            lowerMsg.includes("540") ||
            lowerMsg.includes("503") ||
            lowerMsg.includes("timeout") ||
            lowerMsg.includes("unexpected token")
          ) {
            return {
              user: null,
              error: new Error(
                "Unable to reach Supabase Auth (your Supabase project may be paused/inactive). Resume it in Supabase or use Quick Demo."
              ),
            };
          }
          return { user: null, error: new Error(error.message) };
        }
        if (data.user) {
          if (Array.isArray(data.user.identities) && data.user.identities.length === 0) {
            return {
              user: null,
              error: new Error("An account with this email already exists. Please sign in or reset your password."),
            };
          }

          const hasActiveSession = Boolean(data.session);
          const newShop = shopService.createShop(
            {
              name: resolvedShopName,
              ownerName: cleanName,
              businessType: "supermarket",
              phone: "+91 98000 00000",
              email: cleanEmail,
            },
            proposedShopId,
            hasActiveSession
          );

          // Mirror locally only when session is active so offline / paused fallback stays verified
          if (hasActiveSession) {
            const accounts = this.getLocalAccounts();
            accounts[cleanEmail] = {
              id: data.user.id,
              email: cleanEmail,
              password: cleanPass,
              name: cleanName,
              shopId: newShop.id,
              createdAt: data.user.created_at || new Date().toISOString(),
            };
            this.saveLocalAccounts(accounts);
          }

          // If email confirmation is required by Supabase, return info instead of error
          if (!hasActiveSession) {
            return {
              user: null,
              error: null,
              info: "Account created in Supabase! Please check your email inbox to confirm your address before signing in.",
            };
          }

          const user: User = {
            id: data.user.id,
            email: data.user.email || cleanEmail,
            name: data.user.user_metadata?.full_name || cleanName,
            shopId: newShop.id,
            createdAt: data.user.created_at,
          };
          this.setLocalSession(user);
          shopService.switchActiveTenant(newShop.id, true);
          return { user, error: null };
        }
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Could not reach Supabase auth server.";
        const lowerMsg = msg.toLowerCase();
        if (
          lowerMsg.includes("fetch") ||
          lowerMsg.includes("network") ||
          lowerMsg.includes("paused") ||
          lowerMsg.includes("inactive") ||
          lowerMsg.includes("540") ||
          lowerMsg.includes("503") ||
          lowerMsg.includes("timeout")
        ) {
          return {
            user: null,
            error: new Error(
              "Unable to reach Supabase Auth (your Supabase project may be paused/inactive). Resume it in Supabase or use Quick Demo."
            ),
          };
        }
        return { user: null, error: new Error(msg) };
      }
    }

    // Standalone Browser Account Registration — check duplicate BEFORE creating shop
    const accounts = this.getLocalAccounts();
    if (findLocalAccountByEmail(accounts, cleanEmail)) {
      return {
        user: null,
        error: new Error("An account with this email already exists in this browser. Please sign in instead."),
      };
    }

    const newShop = shopService.createShop(
      {
        name: resolvedShopName,
        ownerName: cleanName,
        businessType: "supermarket",
        phone: "+91 98000 00000",
        email: cleanEmail,
      },
      proposedShopId
    );

    const newAccount: LocalAccount = {
      id: `usr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      email: cleanEmail,
      password: cleanPass,
      name: cleanName,
      shopId: newShop.id,
      createdAt: new Date().toISOString(),
    };
    accounts[cleanEmail] = newAccount;
    this.saveLocalAccounts(accounts);

    const user: User = {
      id: newAccount.id,
      email: newAccount.email,
      name: newAccount.name,
      shopId: newShop.id,
      createdAt: newAccount.createdAt,
    };
    this.setLocalSession(user);
    shopService.switchActiveTenant(newShop.id);
    return { user, error: null };
  },

  async signIn(
    email: string,
    password?: string
  ): Promise<{ user: User | null; error: Error | null }> {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = (password || "").trim();

    if (!cleanEmail || !cleanPass) {
      return { user: null, error: new Error("Please enter both email and password.") };
    }

    // 1. Always support built-in demo merchant accounts first
    for (const demo of Object.values(DEMO_USERS)) {
      if (demo.email.toLowerCase() === cleanEmail) {
        if (VALID_DEMO_PASSWORDS.includes(cleanPass)) {
          shopService.switchActiveTenant(demo.shopId!);
          this.setLocalSession(demo);
          return { user: demo, error: null };
        }
        return {
          user: null,
          error: new Error(
            "Invalid password for demo account. Use password 'sellora123' or click Quick Demo Account above."
          ),
        };
      }
    }

    // 2. If Supabase Cloud Auth is configured, authenticate with Supabase
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPass,
        });

        if (error) {
          const lowerMsg = error.message.toLowerCase();
          if (lowerMsg.includes("email not confirmed")) {
            return {
              user: null,
              error: new Error("Please confirm your email via the link sent to your inbox, then sign in."),
            };
          }
          // If Supabase returned network failure / paused error, try verified local browser cache
          if (
            lowerMsg.includes("fetch") ||
            lowerMsg.includes("network") ||
            lowerMsg.includes("paused") ||
            lowerMsg.includes("inactive") ||
            lowerMsg.includes("540") ||
            lowerMsg.includes("503") ||
            lowerMsg.includes("timeout") ||
            lowerMsg.includes("unexpected token")
          ) {
            const localFallback = this.verifyLocalCredentials(cleanEmail, cleanPass);
            if (localFallback.user) return localFallback;
            return {
              user: null,
              error: new Error(
                "Could not reach Supabase Auth (your Supabase project may be paused/inactive). Resume it in Supabase or use Quick Demo."
              ),
            };
          }
          return {
            user: null,
            error: new Error(error.message || "Invalid email or password."),
          };
        }

        if (data.user) {
          const ownerName =
            data.user.user_metadata?.full_name || cleanEmail.split("@")[0];
          const assignedShopId =
            data.user.user_metadata?.shop_id || `shop-sb-${data.user.id.slice(0, 12)}`;

          shopService.ensureTenantProfile({
            id: assignedShopId,
            name: data.user.user_metadata?.shop_name,
            ownerName,
            email: data.user.email || cleanEmail,
          });
          shopService.switchActiveTenant(assignedShopId, true);

          const user: User = {
            id: data.user.id,
            email: data.user.email || cleanEmail,
            name: ownerName,
            shopId: assignedShopId,
            createdAt: data.user.created_at,
          };
          this.setLocalSession(user);
          return { user, error: null };
        }
        return { user: null, error: new Error("Failed to authenticate user session.") };
      } catch {
        const localFallback = this.verifyLocalCredentials(cleanEmail, cleanPass);
        if (localFallback.user) return localFallback;
        return {
          user: null,
          error: new Error(
            "Unable to reach Supabase Auth (project may be paused/inactive). Check your connection or try Quick Demo."
          ),
        };
      }
    }

    // 3. Standalone Browser Account Authentication
    return this.verifyLocalCredentials(cleanEmail, cleanPass);
  },

  verifyLocalCredentials(
    cleanEmail: string,
    cleanPass: string
  ): { user: User | null; error: Error | null } {
    const accounts = this.getLocalAccounts();
    const existingAccount = findLocalAccountByEmail(accounts, cleanEmail);

    if (existingAccount) {
      if (existingAccount.password === cleanPass) {
        shopService.ensureTenantProfile({
          id: existingAccount.shopId,
          ownerName: existingAccount.name,
          email: existingAccount.email,
        });
        shopService.switchActiveTenant(existingAccount.shopId);

        const user: User = {
          id: existingAccount.id,
          email: existingAccount.email,
          name: existingAccount.name,
          shopId: existingAccount.shopId,
          createdAt: existingAccount.createdAt,
        };
        this.setLocalSession(user);
        return { user, error: null };
      }
      return {
        user: null,
        error: new Error("Invalid password. Please check your credentials and try again."),
      };
    }

    return {
      user: null,
      error: new Error(
        "No account found for this email in this browser. Accounts created in another browser/device require Supabase Auth, or register your shop here."
      ),
    };
  },

  async resetPassword(
    email: string,
    newPassword?: string
  ): Promise<{ success: boolean; message: string }> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes("@")) {
      return { success: false, message: "Enter a valid email address first." };
    }

    if (isSupabaseConfigured && supabase) {
      try {
        const redirectTo =
          typeof window !== "undefined" ? `${window.location.origin}/login` : undefined;
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo,
        });
        if (error) {
          return { success: false, message: error.message };
        }
        return {
          success: true,
          message: `Password reset email sent to ${cleanEmail}. Check your inbox.`,
        };
      } catch (err: unknown) {
        return {
          success: false,
          message: err instanceof Error ? err.message : "Could not send reset email.",
        };
      }
    }

    const cleanNew = (newPassword || "").trim();
    if (cleanNew.length < 6) {
      return { success: false, message: "New password must be at least 6 characters." };
    }

    const accounts = this.getLocalAccounts();
    const target = findLocalAccountByEmail(accounts, cleanEmail);
    if (!target) {
      return {
        success: false,
        message: "No local account found for this email in this browser.",
      };
    }

    accounts[target.email] = { ...target, password: cleanNew };
    this.saveLocalAccounts(accounts);
    return {
      success: true,
      message: `Password updated for ${target.email}. You can sign in now.`,
    };
  },

  async updateSupabasePassword(newPassword: string): Promise<{ success: boolean; message: string }> {
    const cleanNew = (newPassword || "").trim();
    if (cleanNew.length < 6) {
      return { success: false, message: "New password must be at least 6 characters." };
    }
    if (!isSupabaseConfigured || !supabase) {
      return { success: false, message: "Supabase Cloud Auth is not configured." };
    }
    try {
      const { error } = await supabase.auth.updateUser({ password: cleanNew });
      if (error) {
        return { success: false, message: error.message };
      }
      return {
        success: true,
        message: "Password updated in Supabase! You can sign in with your new password now.",
      };
    } catch (err: unknown) {
      return {
        success: false,
        message: err instanceof Error ? err.message : "Could not update password.",
      };
    }
  },

  async restoreSession(): Promise<User | null> {
    const localUser = this.getCurrentUser();

    if (!isSupabaseConfigured || !supabase) {
      return localUser;
    }

    // Keep dedicated demo sessions instant even when Supabase is active
    if (localUser?.shopId && isDemoShop(localUser.shopId)) {
      return localUser;
    }

    try {
      const { data } = await supabase.auth.getSession();
      const sbUser = data.session?.user;
      if (sbUser) {
        const ownerName =
          sbUser.user_metadata?.full_name || (sbUser.email || "merchant").split("@")[0];
        const assignedShopId =
          sbUser.user_metadata?.shop_id || `shop-sb-${sbUser.id.slice(0, 12)}`;

        shopService.ensureTenantProfile({
          id: assignedShopId,
          name: sbUser.user_metadata?.shop_name,
          ownerName,
          email: sbUser.email || "",
        });
        shopService.switchActiveTenant(assignedShopId, true);

        const user: User = {
          id: sbUser.id,
          email: sbUser.email || "",
          name: ownerName,
          shopId: assignedShopId,
          createdAt: sbUser.created_at,
        };
        this.setLocalSession(user);
        return user;
      }
    } catch {
      // Fallback to verified local session only if Supabase is temporarily unreachable
      return localUser;
    }

    // Preserve explicit offline/local registered accounts when Supabase has no active session
    if (localUser?.email) {
      const accounts = this.getLocalAccounts();
      if (findLocalAccountByEmail(accounts, localUser.email.toLowerCase())) {
        return localUser;
      }
    }
    return null;
  },

  async signInDemo(tenantId: string = "shop-ravi-stores"): Promise<User> {
    const targetUser = DEMO_USERS[tenantId] || DEMO_USER;
    shopService.switchActiveTenant(targetUser.shopId!);
    this.setLocalSession(targetUser);
    return targetUser;
  },

  async signOut(): Promise<void> {
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.signOut();
      } catch (err) {
        console.error("Supabase signOut error:", err);
      }
    }
    if (typeof window !== "undefined") {
      localStorage.removeItem(LOCAL_STORAGE_USER_KEY);
      localStorage.removeItem(LOCAL_STORAGE_SESSION_KEY);
    }
  },

  getCurrentUser(): User | null {
    if (typeof window === "undefined") return null;
    const stored = localStorage.getItem(LOCAL_STORAGE_USER_KEY);
    if (!stored) return null;
    try {
      const parsed = JSON.parse(stored);
      if (parsed.email === "rahul.verma@kiranamart.in") {
        this.setLocalSession(DEMO_USER);
        return DEMO_USER;
      }
      return parsed;
    } catch {
      return null;
    }
  },

  setLocalSession(user: User): void {
    if (typeof window === "undefined") return;
    localStorage.setItem(LOCAL_STORAGE_USER_KEY, JSON.stringify(user));
    localStorage.setItem(
      LOCAL_STORAGE_SESSION_KEY,
      JSON.stringify({
        token: `sess-${Date.now()}`,
        userId: user.id,
        shopId: user.shopId,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
      })
    );
  },
};
