import React, { useState } from 'react';
import { Download, Smartphone, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="min-h-[36px] px-3 py-1.5 rounded-[4px] bg-white hover:bg-[#F5F6F8] border border-[#D5DBE3] hover:border-[#0057FF] text-xs font-medium text-[#0057FF] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Download className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Uygulamayı Yükle</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="min-h-[36px] px-3 py-1.5 rounded-[4px] bg-white hover:bg-[#F5F6F8] border border-[#D5DBE3] text-xs font-medium text-[#0F1115] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Smartphone className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Ana Ekrana Ekle</span>
        </button>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-pwa-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1115]/50 backdrop-blur-xs p-4"
          >
            <div className="w-full max-w-sm rounded-[8px] bg-white border border-[#D5DBE3] p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between gap-2">
                <h3 id="ios-pwa-title" className="text-base font-bold text-[#0F1115]">
                  OtoCetvel’i Ana Ekrana Ekle
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Kapat"
                  className="min-h-[40px] min-w-[40px] rounded-[4px] flex items-center justify-center text-[#525866] hover:text-[#0F1115] hover:bg-[#F5F6F8] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <ol className="space-y-2 text-sm text-[#525866] list-decimal list-inside">
                <li>
                  Safari alt çubuğundaki <strong className="text-[#0F1115]">Paylaş</strong> simgesine dokunun.
                </li>
                <li>
                  Aşağı kaydırıp <strong className="text-[#0F1115]">Ana Ekrana Ekle</strong> seçeneğini seçin.
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full min-h-[44px] rounded-[4px] bg-[#0F1115] hover:bg-[#232730] text-white font-semibold text-sm transition-colors cursor-pointer"
              >
                Anladım
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-[72px] md:bottom-4 left-4 right-4 sm:right-auto z-50 flex items-center gap-2 rounded-[4px] bg-[#0F1115] px-3.5 py-2 text-xs font-medium text-white shadow-lg"
    >
      <span>Çevrimdışı Mod — Önbellekteki araç verileri kullanılıyor.</span>
    </div>
  );
};
