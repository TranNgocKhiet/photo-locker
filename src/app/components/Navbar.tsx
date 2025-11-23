"use client";

import Link from "next/link";
import { UserButton, SignInButton, SignedIn, SignedOut } from "@clerk/nextjs";
import { useState, useEffect } from "react";
import PinModal from "./PinModal"; 
import { useLockerState } from "../../hooks/useLockerState";
import { useRouter } from "next/navigation"; 
import Image from "next/image";

type ModalMode = 'CLOSE' | 'UNLOCK' | 'SET' | 'CHANGE';

export default function Navbar() {
  const [modalMode, setModalMode] = useState<ModalMode>('CLOSE');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const { isUnlocked, unlockLocker, lockLocker } = useLockerState();
  const router = useRouter(); 
  
  const [isPinSet, setIsPinSet] = useState<boolean | null>(null); 

  useEffect(() => {
    async function checkPinStatus() {
      try {
        const response = await fetch('/api/pin-status');
        const data = await response.json();
        setIsPinSet(data.isSet);
      } catch {
          setIsPinSet(false);
        }
    }
    checkPinStatus();
  }, []); 

  const handleLockerClick = () => {
    if (isUnlocked) {
      lockLocker();
      setTimeout(() => { router.refresh(); }, 0); 
    } else {
      if (isPinSet !== null) {
        setModalMode(isPinSet ? 'UNLOCK' : 'SET');
      }
    }
  };

  const handleModalClose = () => {
    setModalMode('CLOSE');
  };
  
  const handleUnlockAndRefresh = () => {
    unlockLocker();
    setIsPinSet(true);
    setTimeout(() => {
        router.refresh(); 
    }, 0);
  };

  const lockerButtonText = isPinSet === null 
    ? 'Đang tải...' 
    : isUnlocked 
      ? '🔓 Khóa Locker' 
      : '🔒 Mở Khóa Locker';
      
  const isLockerDisabled = isPinSet === null;

  return (
    <nav className="bg-white shadow-md p-3 sm:p-4 sticky top-0 z-[150]">
      <div className="container mx-auto flex justify-between items-center">
        
        <Link href="/" className="flex items-center gap-2">
          <Image
            src="/logo.png"
            alt="Photo Locker Logo"
            width={56}
            height={56}
            className="w-10 h-10 sm:w-14 sm:h-14"
          />
          <span className="text-lg sm:text-xl font-bold text-blue-600 hover:text-blue-800 hidden sm:inline">Photo Locker</span>
          <span className="text-sm font-semibold text-blue-600 sm:hidden">Locker</span>
        </Link>

        {/* Desktop actions (hidden on mobile) */}
        <div className="hidden md:flex items-center gap-3 md:gap-6">
          
            <SignedIn>
            <button
              onClick={() => setModalMode(isPinSet ? 'CHANGE' : 'SET')}
              className="text-gray-600 hover:text-black font-medium text-xs sm:text-sm mr-2 sm:mr-3 px-2 py-1 sm:px-0 sm:py-0"
            >
              <span className="hidden sm:inline">{isPinSet ? 'Đổi PIN' : 'Đặt PIN'}</span>
              <span className="sm:hidden">PIN</span>
            </button>

            <button
              onClick={handleLockerClick}
              disabled={isLockerDisabled}
              className={`rounded-full font-medium shadow-md transition-colors flex items-center justify-center ${isLockerDisabled ? 'bg-gray-400 cursor-not-allowed' : ''} ${isUnlocked ? 'bg-green-500 text-white hover:bg-green-600' : 'bg-black text-white hover:bg-gray-800'} px-3 py-1 sm:px-4 sm:py-2 text-xs sm:text-sm`}
            >
              <span className="hidden sm:inline">{lockerButtonText}</span>
              <span className="sm:hidden">{isUnlocked ? '🔓' : '🔒'}</span>
            </button>
            
            <Link 
              href="/upload" 
              className="bg-blue-600 text-white px-3 py-1 sm:px-4 sm:py-2 rounded hover:bg-blue-700 flex items-center gap-2 shadow-md transition-transform hover:scale-105 text-sm sm:text-sm"
            >
              <span className="hidden sm:inline">Tải ảnh lên</span>
              <span className="sm:hidden">Tải</span>
            </Link>
          </SignedIn>

          <div>
            <SignedIn>
              <div className="w-9 h-9 sm:w-auto sm:h-auto">
                <UserButton afterSignOutUrl="/" />
              </div>
            </SignedIn>
            <SignedOut>
              <SignInButton mode="modal">
                <button className="bg-black text-white px-3 py-1 sm:px-4 sm:py-2 rounded-full text-xs sm:text-sm hover:bg-gray-800">
                  <span className="hidden sm:inline">Đăng nhập</span>
                  <span className="sm:hidden">ĐN</span>
                </button>
              </SignInButton>
            </SignedOut>
          </div>
        </div>
      </div>

      {/* Mobile vertical nav: top-right compact bar with expand button (closer to edge) */}
      <div className="md:hidden fixed right-2 top-4 z-[180]">
        <div className="flex flex-col items-center gap-2">
          <button
            onClick={() => setMobileNavOpen((s) => !s)}
            aria-expanded={mobileNavOpen}
            aria-label={mobileNavOpen ? 'Đóng menu' : 'Mở menu'}
            className={`w-10 h-10 rounded-full bg-white shadow-md flex items-center justify-center text-lg ${mobileNavOpen ? 'hidden' : ''}`}
          >
            ⋮
          </button>

          {mobileNavOpen && (
            <>
              {/* overlay to allow clicking anywhere to close */}
              <div className="fixed inset-0 z-[175]" onClick={() => setMobileNavOpen(false)} />

              <div className="mt-2 relative flex flex-col gap-2 bg-white p-2 rounded-lg shadow-lg w-44 z-[180]">
                <button
                  onClick={() => setMobileNavOpen(false)}
                  aria-label="Close menu"
                  className="absolute right-2 top-2 w-8 h-8 flex items-center rounded-full justify-center text-sm hover:bg-gray-300"
                >
                  ✕
                </button>

                <div className="pt-8">{/* pad for close button */}
                  <SignedIn>
                    <div className="px-1">
                      <UserButton afterSignOutUrl="/" />
                    </div>

                    <div className="pt-1 border-t border-gray-100" />

                    <Link href="/upload" className="block text-left text-sm px-2 py-1 rounded hover:bg-gray-100" onClick={() => setMobileNavOpen(false)}>
                      Tải ảnh lên
                    </Link>

                    <button
                      onClick={() => { handleLockerClick(); setMobileNavOpen(false); }}
                      disabled={isLockerDisabled}
                      className={`text-left text-sm px-2 py-1 rounded ${isLockerDisabled ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'}`}
                    >
                      {isUnlocked ? 'Khóa Locker' : 'Mở khóa'}
                    </button>

                    <br></br>
                    
                    <button
                      onClick={() => { setModalMode(isPinSet ? 'CHANGE' : 'SET'); setMobileNavOpen(false); }}
                      className="text-left text-sm px-2 py-1 rounded hover:bg-gray-100"
                    >
                      {isPinSet ? 'Đổi PIN' : 'Đặt PIN'}
                    </button>
                  </SignedIn>

                  <SignedOut>
                    <SignInButton mode="modal">
                      <button className="w-full text-left text-sm px-2 py-1 rounded hover:bg-gray-100" onClick={() => setMobileNavOpen(false)}>Đăng nhập</button>
                    </SignInButton>
                  </SignedOut>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
      
      {modalMode !== 'CLOSE' && (
          <PinModal 
              onClose={handleModalClose}
              isPinSet={isPinSet!} 
              mode={modalMode}
              onUnlock={handleUnlockAndRefresh} 
          />
      )}
    </nav>
  );
}