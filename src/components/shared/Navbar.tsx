"use client";

import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { useState } from "react";

export default function Navbar() {
  const { data: session } = useSession();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isAdmin = session?.user?.role === "admin";

  const handleSignOut = () => {
    signOut({ callbackUrl: "/" });
  };

  const closeMenu = () => setIsMenuOpen(false);

  const AuthenticatedLinks = () => (
    <>
      <Link
        href="/"
        className="text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
      >
        Home
      </Link>
      <Link
        href="/ambulance"
        className="text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
      >
        Ambulance
      </Link>
      <Link
        href="/doctors"
        className="text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
      >
        Doctors
      </Link>
      <Link
        href="/profile"
        className="text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
      >
        Profile
      </Link>
      {isAdmin && (
        <Link
          href="/dashboard"
          className="text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
        >
          Dashboard
        </Link>
      )}
      <div className="flex items-center space-x-3">
        <div className="hidden lg:flex items-center space-x-2">
          <div className="w-8 h-8 bg-teal-100 rounded-full flex items-center justify-center">
            <span className="text-teal-600 font-semibold text-sm">
              {session?.user?.name?.charAt(0)}
            </span>
          </div>
          <div className="text-sm text-left leading-tight">
            <p className="font-medium text-gray-900">{session?.user?.name}</p>
            <p className="text-teal-600 capitalize">{session?.user?.role}</p>
          </div>
        </div>
        <button
          onClick={handleSignOut}
          className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors text-sm font-medium"
        >
          Sign Out
        </button>
      </div>
    </>
  );

  const GuestLinks = () => (
    <>
      <Link
        href="/"
        className="text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
      >
        Home
      </Link>
      <Link
        href="/ambulance"
        className="text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
      >
        Ambulance
      </Link>
      <Link
        href="/doctors"
        className="text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
      >
        Doctors
      </Link>
      <Link
        href="/auth/signin"
        className="text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-sm font-medium transition-colors"
      >
        Sign In
      </Link>
      <Link
        href="/auth/signup"
        className="bg-teal-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-teal-700 transition-colors"
      >
        Sign Up
      </Link>
    </>
  );

  return (
    <nav className="bg-white shadow-lg border-b border-teal-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link href="/" className="flex items-center">
              <div className="w-8 h-8 bg-teal-600 rounded-lg flex items-center justify-center mr-3">
                <span className="text-white font-bold text-lg">H</span>
              </div>
              <span className="text-xl font-bold text-teal-600">
                Health Portal
              </span>
            </Link>
          </div>

          <div className="hidden md:flex items-center space-x-4">
            {session ? <AuthenticatedLinks /> : <GuestLinks />}
          </div>

          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsMenuOpen((prev) => !prev)}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-teal-600 hover:bg-teal-50 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-teal-500 transition-colors"
            >
              <span className="sr-only">Open main menu</span>
              {isMenuOpen ? (
                <svg
                  className="block h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              ) : (
                <svg
                  className="block h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {isMenuOpen && (
        <div className="md:hidden">
          <div className="px-4 pt-2 pb-3 space-y-1 bg-white border-t border-teal-100">
            {session ? (
              <>
                <Link
                  href="/"
                  className="block text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-base font-medium transition-colors"
                  onClick={closeMenu}
                >
                  Home
                </Link>
                <Link
                  href="/ambulance"
                  className="block text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-base font-medium transition-colors"
                  onClick={closeMenu}
                >
                  Ambulance
                </Link>
                <Link
                  href="/doctors"
                  className="block text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-base font-medium transition-colors"
                  onClick={closeMenu}
                >
                  Doctors
                </Link>
                <Link
                  href="/profile"
                  className="block text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-base font-medium transition-colors"
                  onClick={closeMenu}
                >
                  Profile
                </Link>
                {isAdmin && (
                  <Link
                    href="/dashboard"
                    className="block text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-base font-medium transition-colors"
                    onClick={closeMenu}
                  >
                    Dashboard
                  </Link>
                )}
                <div className="px-3 py-2 rounded-md bg-teal-50 text-sm text-teal-700">
                  <p className="font-medium">{session.user?.name}</p>
                  <p className="capitalize">{session.user?.role}</p>
                </div>
                <button
                  onClick={() => {
                    closeMenu();
                    handleSignOut();
                  }}
                  className="w-full text-left bg-red-600 text-white px-3 py-2 rounded-md text-base font-medium hover:bg-red-700 transition-colors"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/"
                  className="block text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-base font-medium transition-colors"
                  onClick={closeMenu}
                >
                  Home
                </Link>
                <Link
                  href="/ambulance"
                  className="block text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-base font-medium transition-colors"
                  onClick={closeMenu}
                >
                  Ambulance
                </Link>
                <Link
                  href="/doctors"
                  className="block text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-base font-medium transition-colors"
                  onClick={closeMenu}
                >
                  Doctors
                </Link>
                <Link
                  href="/auth/signin"
                  className="block text-gray-700 hover:text-teal-600 px-3 py-2 rounded-md text-base font-medium transition-colors"
                  onClick={closeMenu}
                >
                  Sign In
                </Link>
                <Link
                  href="/auth/signup"
                  className="block bg-teal-600 text-white px-3 py-2 rounded-md text-base font-medium hover:bg-teal-700 transition-colors"
                  onClick={closeMenu}
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
