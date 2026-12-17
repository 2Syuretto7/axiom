import { TopBar } from "@/components/shell/TopBar";

export default function SignInLayout({ children }: LayoutProps<"/signin">) {
  return (
    <>
      <TopBar signedOut />
      <main id="main" className="flex min-h-dvh flex-col pt-topbar">
        {children}
      </main>
    </>
  );
}
