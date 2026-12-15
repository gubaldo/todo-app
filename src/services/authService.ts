import {
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "@react-native-firebase/auth";

const auth = getAuth();

export type AuthUser = NonNullable<typeof auth.currentUser>;

export function subscribeToAuthChanges(
  onChange: (user: AuthUser | null) => void,
): () => void {
  return onAuthStateChanged(auth, onChange);
}

export async function signUpWithEmail(
  email: string,
  password: string,
): Promise<AuthUser> {
  const credential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );
  return credential.user;
}

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<AuthUser> {
  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );
  return credential.user;
}

export async function signOutUser(): Promise<void> {
  await signOut(auth);
}
