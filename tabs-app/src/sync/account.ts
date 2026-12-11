import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';
import { supabase } from './client';

function requireCloud() {
  if (!supabase) throw new Error('Sharing is not set up yet. Add your Supabase details to the app (see README).');
  return supabase;
}

export async function appleSignInAvailable(): Promise<boolean> {
  return supabase !== null && (await AppleAuthentication.isAvailableAsync());
}

export async function signInWithApple(): Promise<void> {
  const sb = requireCloud();
  const rawNonce = Crypto.randomUUID();
  const hashedNonce = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, rawNonce);
  const cred = await AppleAuthentication.signInAsync({
    requestedScopes: [
      AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
      AppleAuthentication.AppleAuthenticationScope.EMAIL,
    ],
    nonce: hashedNonce,
  });
  if (!cred.identityToken) throw new Error('Apple did not return a sign-in token.');
  const { error } = await sb.auth.signInWithIdToken({ provider: 'apple', token: cred.identityToken, nonce: rawNonce });
  if (error) throw error;
  const full = [cred.fullName?.givenName, cred.fullName?.familyName].filter(Boolean).join(' ');
  if (full) await sb.auth.updateUser({ data: { full_name: full } });
}

/** Step 1 of email sign-in: Supabase emails a 6-digit code. */
export async function sendEmailCode(email: string): Promise<void> {
  const { error } = await requireCloud().auth.signInWithOtp({ email: email.trim(), options: { shouldCreateUser: true } });
  if (error) throw error;
}

/** Step 2: verify the code from the email. */
export async function verifyEmailCode(email: string, code: string): Promise<void> {
  const { error } = await requireCloud().auth.verifyOtp({ email: email.trim(), token: code.trim(), type: 'email' });
  if (error) throw error;
}

export async function setDisplayName(name: string): Promise<void> {
  const { error } = await requireCloud().auth.updateUser({ data: { full_name: name.trim() } });
  if (error) throw error;
}

export async function signOut(): Promise<void> {
  await supabase?.auth.signOut();
}
