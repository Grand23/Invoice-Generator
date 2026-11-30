import React from "react";
import {
  CircleHelp,
  CloudUpload,
  FileText,
  FolderOpen,
  LogIn,
  LogOut,
  Shield,
  Moon,
  Printer,
  RotateCcw,
  Sparkles,
  Sun,
} from "lucide-react";
import { Button } from "../common/Button";

/** Header actions connect invoice controls, account features, theme, and help. */
interface Props {
  userName?: string;
  isAdmin: boolean;
  isSaving: boolean;
  isDarkTheme: boolean;
  onToggleTheme: () => void;
  onOpenHelp: () => void;
  onPrint: () => void;
  onResetSample: () => void;
  onClearBlank: () => void;
  onSaveCloud: () => void;
  onOpenHistory: () => void;
  onOpenAdmin: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<Props> = ({
  userName,
  isAdmin,
  isSaving,
  isDarkTheme,
  onToggleTheme,
  onOpenHelp,
  onPrint,
  onResetSample,
  onClearBlank,
  onSaveCloud,
  onOpenHistory,
  onOpenAdmin,
  onOpenAuth,
  onLogout,
}) => {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600 text-white">
            <FileText className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold leading-tight text-slate-900">
              G-Invoicer
            </h1>
            <p className="text-xs text-slate-500">
              {userName
                ? `Signed in as ${userName}`
                : "Live Template Editor & Cloud Builder"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={onToggleTheme}
            aria-label={`Switch to ${isDarkTheme ? "light" : "dark"} theme`}
          >
            {isDarkTheme ? (
              <Sun className="h-3.5 w-3.5" />
            ) : (
              <Moon className="h-3.5 w-3.5" />
            )}
            {isDarkTheme ? "Light theme" : "Dark theme"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={onOpenHelp}
            aria-label="Open G-Invoicer guide"
          >
            <CircleHelp className="h-3.5 w-3.5" />
            Help
          </Button>
          <Button variant="ghost" size="sm" onClick={onClearBlank}>
            <RotateCcw className="h-3.5 w-3.5" />
            Blank
          </Button>
          <Button variant="secondary" size="sm" onClick={onResetSample}>
            <Sparkles className="h-3.5 w-3.5 text-blue-600" />
            Sample
          </Button>

          {userName ? (
            <>
              <Button variant="secondary" size="sm" onClick={onOpenHistory}>
                <FolderOpen className="h-3.5 w-3.5 text-slate-600" />
                Saved ({userName.split(" ")[0]})
              </Button>
              {isAdmin && (
                <Button variant="secondary" size="sm" onClick={onOpenAdmin}>
                  <Shield className="h-3.5 w-3.5" />
                  Admin
                </Button>
              )}
              <Button
                variant="secondary"
                size="sm"
                onClick={onSaveCloud}
                disabled={isSaving}
              >
                <CloudUpload className="h-3.5 w-3.5 text-emerald-600" />
                {isSaving ? "Saving..." : "Save to Cloud"}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={onLogout}
                title="Log out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </Button>
            </>
          ) : (
            <Button variant="secondary" size="sm" onClick={onOpenAuth}>
              <LogIn className="h-3.5 w-3.5 text-blue-600" />
              Sign In to Save
            </Button>
          )}

          <Button variant="primary" size="sm" onClick={onPrint}>
            <Printer className="h-3.5 w-3.5" />
            Print / PDF
          </Button>
        </div>
      </div>
    </header>
  );
};
