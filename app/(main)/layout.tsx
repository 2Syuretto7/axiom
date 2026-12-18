import { TopBar } from "@/components/shell/TopBar";
import { TutorProvider } from "@/components/tutor/TutorContext";

export default function MainLayout({ children }: LayoutProps<"/">) {
  return (
    <TutorProvider>
      <TopBar />
      <main id="main" className="flex min-h-dvh flex-col pt-topbar">
        {children}
      </main>
    </TutorProvider>
  );
}
