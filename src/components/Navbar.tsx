import React from 'react';
import { Shield } from 'lucide-react';
import { User } from '../types.ts';
import KeyraLogo from './KeyraLogo';

interface NavbarProps {
  user: User | null;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onLogout: () => void;
  onNavigateCatalog: () => void;
  onOpenDocs: () => void;
  onOpenAdmin?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  onOpenAuth,
  onLogout,
  onNavigateCatalog,
  onOpenDocs,
  onOpenAdmin,
}) => {
  const isAdminUser = user && (user.isFounder || user.isAdmin || user.role === 'admin');

  return (
    <header className="relative z-20 pl-6 pr-6 py-6 w-full">
      <div className="liquid-glass rounded-full px-6 py-3 flex items-center justify-between max-w-5xl mx-auto backdrop-blur-md border border-white/10">
        {/* Left: Brand Logo */}
        <div 
          onClick={onNavigateCatalog}
          className="cursor-pointer group select-none"
        >
          <KeyraLogo size="md" />
        </div>

        {/* Middle: Navigation Links */}
        <nav className="hidden md:flex items-center gap-8">
          <button 
            onClick={onNavigateCatalog}
            className="text-white/80 hover:text-white transition-colors text-sm font-medium cursor-pointer"
          >
            API Catalog
          </button>
          <button 
            onClick={onOpenDocs}
            className="text-white/80 hover:text-white transition-colors text-sm font-medium cursor-pointer"
          >
            Documentation
          </button>
          <button 
            onClick={onNavigateCatalog}
            className="text-white/80 hover:text-white transition-colors text-sm font-medium cursor-pointer"
          >
            Pricing
          </button>
        </nav>

        {/* Right: Actions */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              {isAdminUser && onOpenAdmin && (
                <button
                  onClick={onOpenAdmin}
                  className="liquid-glass rounded-full px-3.5 py-1.5 text-amber-300 text-xs font-semibold hover:bg-amber-500/20 transition-all flex items-center gap-1.5 border border-amber-500/30 cursor-pointer shadow-lg shadow-amber-500/10"
                >
                  <Shield size={13} /> Admin Panel
                </button>
              )}
              <span className="text-xs text-white/70 hidden sm:inline font-medium">
                {user.name || user.email}
              </span>
              <button
                onClick={onLogout}
                className="text-white/80 hover:text-white text-xs px-3 py-1.5 rounded-full hover:bg-white/10 transition-colors cursor-pointer"
              >
                Log Out
              </button>
            </div>
          ) : (
            <>
              <button
                onClick={() => onOpenAuth('login')}
                className="text-white/80 hover:text-white transition-colors text-sm font-medium px-2 py-1 cursor-pointer"
              >
                Log In
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                className="liquid-glass rounded-full px-5 py-2 text-white hover:bg-white/10 transition-all text-sm font-medium active:scale-95 cursor-pointer border border-white/10"
              >
                Register Free
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

