import { TopBar } from "@/components/shell/TopBar";

export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <TopBar />
      <main id="main" className="flex min-h-dvh flex-col pt-topbar">
        {children}
      </main>
    </>
  );
}
