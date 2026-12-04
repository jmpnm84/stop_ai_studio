import React, { useEffect, useState } from 'react';
import {
  ArrowDownToLine,
  CheckCircle2,
  ChevronRight,
  Database,
  Download,
  RefreshCw,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';
import type { AppMode } from '../types.ts';

interface SettingsModalProps {
  open: boolean;
  mode?: AppMode;
  referencesCount: number;
  currentVersion: string;
  updateAvailable: boolean;
  checkingUpdate: boolean;
  installingUpdate: boolean;
  onClose: () => void;
  onOpenDatabase: () => void;
  onCheckOrInstallUpdate: () => Promise<void>;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  mode = 'normal',
  referencesCount,
  currentVersion,
  updateAvailable,
  checkingUpdate,
  installingUpdate,
  onClose,
  onOpenDatabase,
  onCheckOrInstallUpdate,
}) => {
  const isIncoming = mode === 'incoming';
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [installingApp, setInstallingApp] = useState(false);

  useEffect(() => {
    if (!open) {
      setShowInstallGuide(false);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleInstallAppClick = async () => {
    if (isInstallable) {
      setInstallingApp(true);
      try {
        const accepted = await install();
        if (!accepted) {
          setShowInstallGuide(true);
        }
      } finally {
        setInstallingApp(false);
      }
    } else {
      setShowInstallGuide((prev) => !prev);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-[#171a45]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white border border-[#929496]/40 rounded-lg shadow-xl w-full max-w-md overflow-hidden">
        {/* Official TRIGO Blue -> Green Top Accent Strip */}
        <div className="h-[4px] w-full trigo-gradient-brand" aria-hidden="true" />

        {/* Header */}
        <div className="px-6 py-4 border-b border-[#e6e7e8] flex items-start justify-between gap-4">
          <div>
            <h2
              id="settings-modal-title"
              className="font-display text-lg font-bold text-[#004983] leading-tight"
            >
              Definições
            </h2>
            {/* Signature TRIGO Green Underscore aligned under first 5 letters */}
            <div className="h-[3px] w-11 bg-[#a8c855] mt-1.5" aria-hidden="true" />
            <p className="text-xs text-[#929496] mt-2 trigo-tabular">
              Versão {currentVersion}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar definições"
            className="inline-flex items-center justify-center w-9 h-9 rounded-md text-[#59595b] hover:text-[#171a45] hover:bg-[#e6e7e8] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Settings List */}
        <div className="divide-y divide-[#e6e7e8]">
          {/* Base de Dados */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenDatabase();
            }}
            className="w-full px-6 py-4 flex items-center justify-between gap-4 text-left hover:bg-[#e6e7e8]/45 transition-colors cursor-pointer"
          >
            <div className="flex items-start gap-3 min-w-0">
              <div className="mt-0.5 text-[#004983] shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#171a45]">
                  {isIncoming ? 'Base de Dados | Incoming' : 'Base de Dados'}
                </div>
                <div className="text-xs text-[#59595b] mt-0.5 trigo-tabular">
                  <span className="font-bold text-[#004983]">
                    {referencesCount.toLocaleString('pt-PT')}
                  </span>{' '}
                  referências <span className="text-[#929496] mx-1">|</span> Adicionar, editar ou remover
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#929496] shrink-0" />
          </button>

          {/* Atualizações */}
          <div className="px-6 py-4 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3 min-w-0">
              <div className="mt-0.5 text-[#004983] shrink-0">
                {updateAvailable ? (
                  <ArrowDownToLine className="w-5 h-5 text-[#004983]" />
                ) : (
                  <RefreshCw
                    className={`w-5 h-5 ${checkingUpdate ? 'animate-spin' : ''}`}
                  />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[#171a45]">
                  {updateAvailable
                    ? 'Atualização disponível'
                    : 'Atualizações da aplicação'}
                </div>
                <div className="text-xs text-[#59595b] mt-0.5">
                  {updateAvailable
                    ? 'Nova versão pronta a instalar.'
                    : 'Verificar se existem novas versões.'}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckOrInstallUpdate}
              disabled={checkingUpdate || installingUpdate}
              className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60 ${
                updateAvailable
                  ? 'bg-[#a8c855] text-[#171a45] hover:bg-[#96b843]'
                  : 'bg-[#004983] text-white hover:bg-[#171a45]'
              }`}
            >
              {updateAvailable ? (
                <span>
                  {installingUpdate
                    ? 'A instalar...'
                    : 'Instalar Atualização'}
                </span>
              ) : (
                <span>
                  {checkingUpdate ? 'A verificar...' : 'Atualizar'}
                </span>
              )}
            </button>
          </div>

          {/* Instalar Aplicação */}
          <div className="px-6 py-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-start gap-3 min-w-0">
                <div className="mt-0.5 text-[#004983] shrink-0">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#171a45]">
                    Instalar Aplicação
                  </div>
                  <div className="text-xs text-[#59595b] mt-0.5">
                    {isInstalled
                      ? 'A aplicação já está instalada neste dispositivo.'
                      : 'Adicionar ao ecrã inicial para acesso rápido e offline.'}
                  </div>
                </div>
              </div>

              {isInstalled ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#004983] whitespace-nowrap shrink-0">
                  <CheckCircle2 className="w-4 h-4 text-[#a8c855]" />
                  <span>Instalada</span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleInstallAppClick}
                  disabled={installingApp}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold text-[#004983] bg-white border border-[#929496]/60 hover:bg-[#e6e7e8]/60 hover:border-[#004983] rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  <Download className="w-3.5 h-3.5 text-[#004983]" />
                  <span>{installingApp ? 'A instalar...' : 'Instalar App'}</span>
                </button>
              )}
            </div>

            {showInstallGuide && !isInstalled && (
              <div className="mt-3 p-3 rounded-md bg-[#e6e7e8]/65 border border-[#929496]/35 text-xs text-[#59595b] leading-relaxed space-y-1.5">
                {isIOS ? (
                  <>
                    <p className="font-bold text-[#171a45]">
                      Como instalar no iPhone / iPad (Safari):
                    </p>
                    <p>
                      1. Toque no botão <strong>Partilhar</strong> na barra inferior do Safari.
                    </p>
                    <p>
                      2. Selecione <strong>Adicionar ao ecrã principal</strong> e confirme em <strong>Adicionar</strong>.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-bold text-[#171a45]">
                      Como instalar neste navegador:
                    </p>
                    <p>
                      Abra o menu do navegador (<strong>⋮</strong> ou ícone de instalação na barra de endereço) e selecione <strong>Instalar aplicação</strong> ou <strong>Adicionar ao ecrã inicial</strong>.
                    </p>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
