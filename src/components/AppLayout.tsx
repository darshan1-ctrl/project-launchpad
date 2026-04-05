import TopBar from "@/components/TopBar";
import BottomNav from "@/components/BottomNav";
import FloatingActionButton from "@/components/FloatingActionButton";
import OfflineIndicator from "@/components/OfflineIndicator";
import InstallPrompt from "@/components/InstallPrompt";

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
}

const AppLayout = ({ children, title }: AppLayoutProps) => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <TopBar title={title} />
      <OfflineIndicator />
      <main className="flex-1 pb-20 max-w-lg mx-auto w-full" role="main">{children}</main>
      <FloatingActionButton />
      <BottomNav />
      <InstallPrompt />
    </div>
  );
};

export default AppLayout;
