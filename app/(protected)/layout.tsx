import { ProtectedSessionWrapper } from "@/components/ProtectedSessionWrapper";
import { SessionValidator } from "@/components/SessionValidator";
import Sidebar from '@/components/shared/SidebarV2';
import TopNavbar from '@/components/shared/TopNavbar';
import { SessionProvider } from 'next-auth/react';
import { ReactNode } from 'react';
export const dynamic = 'force-dynamic';
interface IProtectedLayout {
  children: ReactNode;
}

const ProtectedLayout = async ({ children }: IProtectedLayout) => {

  return (
    <SessionProvider refetchInterval={60}>
      <SessionValidator>
        <ProtectedSessionWrapper>
          <div className="flex h-screen bg-white">
            <Sidebar />
            <main className="flex-1 flex flex-col w-full min-w-0 transition-all duration-300">
              <TopNavbar />
              <div className="flex-1 overflow-auto bg-linear-to-br from-[#f8f6f2] to-[#f1ebe1] py-4 px-4 sm:px-6 md:px-6 lg:px-8">
                <div className="mx-auto w-full max-h-[95vh]">{children}</div>
              </div>
            </main>
          </div>
        </ProtectedSessionWrapper>
      </SessionValidator>
    </SessionProvider>
  );
};

export default ProtectedLayout;