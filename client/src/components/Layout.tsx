import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const onLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div>
      <nav className="sticky top-0 z-20 border-b border-white/10 bg-slate-900/90 text-white backdrop-blur">
        <div className="mx-auto flex max-w-[1180px] items-center justify-between px-6 py-4 max-md:px-4 max-md:py-3.5">
          <Link to="/projects" className="text-[1.2rem] font-bold tracking-tight text-white no-underline hover:no-underline">
            RAB<span className="text-blue-300">App</span>
          </Link>
          <div className="flex items-center gap-3 text-[0.95rem] text-slate-300">
            <span>{user?.name}</span>
            <button
              className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-white/15 bg-transparent px-3 py-2 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white"
              onClick={onLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </nav>
      <main className="mx-auto max-w-[1180px] px-6 pb-12 pt-8 max-md:px-4 max-md:pb-10 max-md:pt-6">{children}</main>
    </div>
  );
}
