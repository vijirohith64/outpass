'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  LogOut,
  User,
  Shield,
  Check,
  ExternalLink,
  ChevronDown,
} from 'lucide-react';
import DemoAccountSwitcher from './DemoAccountSwitcher';

interface NavbarProps {
  user: any;
}

export default function Navbar({ user }: NavbarProps) {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const router = useRouter();

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 20000); // 20s polling
    return () => clearInterval(interval);
  }, []);

  const fetchNotifications = async () => {
    try {
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (err) {
      // silently fail
    }
  };

  const markAllRead = async () => {
    try {
      await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markAll: true }),
      });
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <header className="sticky top-0 z-30 bg-[#4A151B] text-white border-b-2 border-[#C5A059] shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between py-2.5">
        {/* Brand & Crest */}
        <Link href="/" className="flex items-center gap-3.5 group">
          <div className="relative w-12 h-12 rounded-full overflow-hidden bg-white p-0.5 border border-[#C5A059] shadow-md group-hover:scale-105 transition-transform shrink-0">
            <Image
              src="/images/dsu-logo.png"
              alt="DSU Crest"
              fill
              className="object-contain"
              priority
            />
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-bold tracking-widest text-[#D4AF37] uppercase">
              University Portal
            </span>
            <span className="text-base sm:text-lg font-serif font-black tracking-wide leading-tight text-white group-hover:text-[#F3E5AB] transition">
              DHANALAKSHMI SRINIVASAN UNIVERSITY
            </span>
            <span className="text-[11px] text-[#EBDBB8] tracking-wider font-medium">
              Digital Outpass Management System
            </span>
          </div>
        </Link>

        {/* Right side controls */}
        <div className="flex items-center gap-3">
          {/* Quick Demo Switcher */}
          <DemoAccountSwitcher currentRole={user?.role} />

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="relative p-2 rounded-lg bg-[#5C1D24] hover:bg-[#6A222B] text-[#F3E5AB] transition"
              title="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#C5A059] text-[#4A151B] font-black text-[10px] rounded-full flex items-center justify-center shadow">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <>
                <div
                  className="fixed inset-0 z-40 bg-black/20"
                  onClick={() => setShowNotifications(false)}
                />
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white text-[#2D1810] rounded-xl shadow-2xl border-2 border-[#DEC48E] z-50 overflow-hidden py-2 animate-in fade-in slide-in-from-top-2">
                  <div className="px-4 py-2 border-b border-[#F5EFE4] flex items-center justify-between bg-[#FAF8F5]">
                    <span className="text-xs font-bold font-serif text-[#4A151B]">
                      Notifications ({unreadCount} unread)
                    </span>
                    {unreadCount > 0 && (
                      <button
                        onClick={markAllRead}
                        className="text-[11px] text-[#C5A059] hover:underline font-semibold"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-[#F5EFE4]">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-[#8C7E6F]">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-3 text-xs hover:bg-[#FAF8F5] transition ${
                            !n.read ? 'bg-[#FDFBF7] font-medium' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#4A151B]">{n.title}</span>
                            <span className="text-[10px] text-[#A89885]">
                              {new Date(n.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#5C4D3C] mt-1 leading-relaxed">
                            {n.message}
                          </p>
                          {n.link && (
                            <Link
                              href={n.link}
                              onClick={() => setShowNotifications(false)}
                              className="inline-flex items-center gap-1 mt-1.5 text-[10px] text-[#C5A059] font-bold hover:underline"
                            >
                              View details <ExternalLink className="w-2.5 h-2.5" />
                            </Link>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {/* User Profile Pill */}
          <div className="hidden md:flex items-center gap-2 pl-3 border-l border-[#6A222B]">
            <div className="flex flex-col text-right">
              <span className="text-xs font-bold text-white truncate max-w-[150px]">
                {user?.name}
              </span>
              <span className="text-[10px] text-[#D4AF37] font-semibold uppercase">
                {user?.role?.replace(/_/g, ' ')}
              </span>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#5C1D24] hover:bg-[#7E1625] text-white text-xs font-semibold transition border border-[#6A222B]"
            title="Log out"
          >
            <LogOut className="w-3.5 h-3.5 text-[#F3E5AB]" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  );
}

