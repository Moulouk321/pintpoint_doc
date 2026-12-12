"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { useRouter } from "next/navigation";

export default function SecurityPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [canChangePassword, setCanChangePassword] = useState(false);
  const [loadingUser, setLoadingUser] = useState(true);

  //   const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function getAccount() {
      const supabase = createClient();

      const { data, error } = await supabase.auth.getUser();

      if (error || !data.user) {
        router.replace("/auth/login");
        return;
      }

      setEmail(data.user.email ?? "");

      const providers =
        data.user.app_metadata?.providers ??
        data.user.identities?.map((identity) => identity.provider) ??
        [];

      setCanChangePassword(providers.includes("email"));
      setLoadingUser(false);
    }

    getAccount();
  }, [router]);

  const handlePasswordChange = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (newPassword.length < 8) {
      setError("Your new password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("The new passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();

      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        setError("Your session has expired. Please log in again.");
        return;
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (updateError) {
        setError(updateError.message);
        return;
      }

      setNewPassword("");
      setConfirmPassword("");

      setSuccess("Your password has been updated successfully.");
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    setError("");

    const supabase = createClient();

    const { error } = await supabase.auth.signOut({ scope: "local" });

    if (error) {
      setError(error.message);
      setSigningOut(false);
      return;
    }

    router.replace("/auth/login");
    router.refresh();
  };

  if (loadingUser) {
    return (
      <div className="text-sm text-description">
        Loading security settings...
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">Security</h1>
        <p className="mt-2 text-sm text-description">
          Manage your password and account access.
        </p>
      </div>

      {/* Account information */}
      <section className="bg-white dark:bg-second-background border border-light-grey rounded-xl mb-5">
        <div className="p-5 border-b border-light-grey">
          <h2 className="text-sm font-semibold">Account information</h2>
          <p className="mt-1 text-sm text-description">
            Your account is associated with this email address.
          </p>
        </div>

        <div className="p-5">
          <label className="block text-xs font-medium text-description mb-2">
            Email address
          </label>
          <div className="text-sm font-medium">{email}</div>
        </div>
      </section>

      {/* Password section */}
      <section className="bg-white dark:bg-second-background border border-light-grey rounded-xl mb-5">
        <div className="p-5 border-b border-light-grey">
          <h2 className="text-sm font-semibold">Password</h2>
          <p className="mt-1 text-sm text-description">
            Manage your account password.
          </p>
        </div>

        <div className="p-5">
          {canChangePassword ? (
            <form
              onSubmit={handlePasswordChange}
              className="flex flex-col gap-4 max-w-md"
            >
              <div>
                <label
                  htmlFor="current-password"
                  className="block text-sm font-medium mb-2"
                >
                  Current password
                </label>
              </div>

              <div>
                <label
                  htmlFor="new-password"
                  className="block text-sm font-medium mb-2"
                >
                  New password
                </label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full border border-light-grey rounded-lg px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-foreground/20"
                  required
                />
                <p className="mt-1 text-xs text-description">
                  At least 8 characters.
                </p>
              </div>

              <div>
                <label
                  htmlFor="confirm-password"
                  className="block text-sm font-medium mb-2"
                >
                  Confirm new password
                </label>
                <input
                  id="confirm-password"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full border border-light-grey rounded-lg px-3 py-2 text-sm bg-transparent focus:outline-none focus:ring-2 focus:ring-foreground/20"
                  required
                />
              </div>

              {error && <p className="text-sm text-red-500">{error}</p>}

              {success && <p className="text-sm text-green-600">{success}</p>}

              <button
                type="submit"
                disabled={loading}
                className="self-start cursor-pointer bg-foreground text-background rounded-lg px-4 py-2.5 text-sm font-medium hover:opacity-90 disabled:opacity-50 transition"
              >
                {loading ? "Updating..." : "Update password"}
              </button>
            </form>
          ) : (
            <p className="text-sm text-description leading-6">
              You signed in using Google. Your password is managed through your
              Google account and cannot be changed here.
            </p>
          )}
        </div>
      </section>

      {/* Sign out section */}
      <section className="bg-white dark:bg-second-background border border-light-grey rounded-xl">
        <div className="p-5">
          <h2 className="text-sm font-semibold">Sign out</h2>
          <p className="mt-1 text-sm text-description">
            Sign out of your current session on this device.
          </p>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="mt-4 cursor-pointer border border-light-grey rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-light-grey transition disabled:opacity-50"
          >
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
        </div>
      </section>
    </div>
  );
}
