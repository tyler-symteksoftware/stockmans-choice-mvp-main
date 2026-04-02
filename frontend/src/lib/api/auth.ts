import apiClient from "./client";

export interface AuthTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  refresh_token: string;
  user: {
    id: string;
    email: string;
    role: string;
  };
}

export interface AuthUserResponse {
  id: string;
  email: string;
  role: string;
  user_metadata: Record<string, unknown>;
  app_metadata: Record<string, unknown>;
}

export async function loginWithPassword(
  email: string,
  password: string
): Promise<AuthTokenResponse> {
  const response = await apiClient.post<AuthTokenResponse>(
    "/auth/v1/token?grant_type=password",
    { email, password }
  );
  return response.data;
}

export async function refreshSession(
  refreshToken: string
): Promise<AuthTokenResponse> {
  const response = await apiClient.post<AuthTokenResponse>(
    "/auth/v1/token?grant_type=refresh_token",
    { refresh_token: refreshToken }
  );
  return response.data;
}

export async function logout(): Promise<void> {
  await apiClient.post("/auth/v1/logout");
}

export async function getUser(): Promise<AuthUserResponse> {
  const response = await apiClient.get<AuthUserResponse>("/auth/v1/user");
  return response.data;
}

/**
 * Request a password reset email. Sends POST /auth/v1/recover with email and redirect_to.
 * Does not throw on "user not found" — backend may return 200 to avoid enumeration.
 */
export async function resetPassword(email: string): Promise<void> {
  const redirectTo =
    typeof window !== "undefined"
      ? `${window.location.origin}/reset-password`
      : "";
  await apiClient.post("/auth/v1/recover", {
    email: email.trim(),
    redirect_to: redirectTo,
  });
}

/**
 * Update the current user's password (e.g. after recovery). Requires a valid session (e.g. recovery token in URL).
 * PUT /auth/v1/user with { password }.
 */
export async function updatePassword(password: string): Promise<void> {
  await apiClient.put("/auth/v1/user", { password });
}

/** Update the signed-in user's email (Supabase Auth). Profile row should be updated separately. */
export async function updateUserEmail(email: string): Promise<void> {
  await apiClient.put("/auth/v1/user", { email: email.trim() });
}
