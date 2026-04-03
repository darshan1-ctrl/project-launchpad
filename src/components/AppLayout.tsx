import TopBar from "@/components/TopBar";
import BottomNav from "@/components/BottomNav";
import FloatingActionButton from "@/components/FloatingActionButton";

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
}

const AppLayout = ({ children, title }: AppLayoutProps) => {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <TopBar title={title} />
      <main className="flex-1 pb-20 max-w-lg mx-auto w-full">{children}</main>
      <FloatingActionButton />
      <BottomNav />
    </div>
  );
};

export default AppLayout;
