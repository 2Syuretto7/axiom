import { signOut } from "@/app/signin/actions";

export function SignOut() {
  return (
    <form action={signOut}>
      <button type="submit" className="link-button">
        Sign out
      </button>
    </form>
  );
}
