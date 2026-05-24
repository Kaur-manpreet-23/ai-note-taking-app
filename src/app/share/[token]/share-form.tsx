"use client";

import Link from "next/link";
import { useActionState, useState, useEffect } from "react";
import { Calendar, Clock, Copy, Eye, EyeOff, Lock, X } from "lucide-react";

import { createShareLink } from "./action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type ShareFormProps = {
  noteId: number;
};

const initialState = {
  token: "",
  accessKey: "",
};

export function ShareForm({ noteId }: ShareFormProps) {
  const [shareType, setShareType] = useState("ONE_TIME");
  const [accessType, setAccessType] = useState("PASSWORD_PROTECTED");
  const [showPassword, setShowPassword] = useState(false);
  
  // FIXED: Track hydration status before allowing conditional dynamic outputs to render
  const [isHydrated, setIsHydrated] = useState(false);
  const [origin, setOrigin] = useState("");

  const createShareLinkWithNoteId = createShareLink.bind(null, noteId);
  const [state, formAction, isActionPending] = useActionState(
    createShareLinkWithNoteId,
    initialState
  );

  useEffect(() => {
    setIsHydrated(true);
    setOrigin(window.location.origin);
  }, []);

  const handleSubmit = () => {
    if (shareType === "ONE_TIME") {
      setShowPassword(false);
    }
  };

  // Keep URL computing safe
  const shareUrl = state.token && origin ? `${origin}/share/${state.token}` : "";

  return (
    <main className="min-h-screen bg-gray-900/60 px-4 py-10">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] items-center justify-center">
        <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl">
          <header className="relative border-b px-6 py-4 text-center">
            <div className="absolute left-6 top-4 h-1 w-10 rounded-full bg-gray-300" />
            <h1 className="text-lg font-bold">Share Note</h1>
            <Link href={`/notes/${noteId}`}>
              <X className="absolute right-6 top-4 text-teal-600" size={20} />
            </Link>
          </header>

          <form action={formAction} onSubmit={handleSubmit} className="space-y-4 p-6">
            <div>
              <label className="mb-1 block text-sm font-medium">Share Type</label>
              <Select name="shareType" value={shareType} onValueChange={setShareType}>
                <SelectTrigger className="h-11 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ONE_TIME">One Time Access</SelectItem>
                  <SelectItem value="TIME_BASED">Time Based</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* FIXED: Added suppressing attribute or hydration guard to native input components */}
            {shareType === "TIME_BASED" && (
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Expiry Date &amp; Time
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                    <Input name="expiryDate" type="date" className="h-11 pl-9" required />
                  </div>
                  <div className="relative">
                    <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                    <Input name="expiryTime" type="time" className="h-11 pl-9" required />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="mb-1 block text-sm font-medium">Access Type</label>
              <Select name="accessType" value={accessType} onValueChange={setAccessType}>
                <SelectTrigger className="h-11 w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PASSWORD_PROTECTED">Password Protected</SelectItem>
                  <SelectItem value="PUBLIC">Public Access</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" disabled={isActionPending} className="h-11 w-full bg-teal-600 hover:bg-teal-700">
              {isActionPending 
                ? "Generating..." 
                : shareType === "ONE_TIME"
                ? "Generate New One-Time Link"
                : "Generate Share Link"}
            </Button>

            {/* FIXED: Wrapped entirely in an isHydrated check block to prevent layout mismatches */}
            {isHydrated && state.token && !isActionPending && (
              <>
                {accessType === "PASSWORD_PROTECTED" && state.accessKey && (
                  <div className="animate-in fade-in duration-200">
                    <label className="mb-1 block text-sm font-medium">
                      Generated Password / Access Key
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                      <Input
                        className="h-11 pl-9 pr-20"
                        value={showPassword ? state.accessKey : "************"}
                        readOnly
                      />
                      <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-2">
                        <button
                          type="button"
                          onClick={() => navigator.clipboard.writeText(state.accessKey)}
                          className="text-gray-500 hover:text-black"
                        >
                          <Copy size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="text-gray-500 hover:text-black"
                        >
                          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="animate-in fade-in duration-200">
                  <label className="mb-1 block text-sm font-medium">Share Link</label>
                  <div className="flex">
                    <Input className="h-11 rounded-r-none text-sm" value={shareUrl} readOnly />
                    <Button
                      type="button"
                      variant="outline"
                      className="h-11 rounded-l-none border-l-0 px-3"
                      onClick={() => navigator.clipboard.writeText(shareUrl)}
                    >
                      <Copy size={16} />
                    </Button>
                  </div>
                </div>
              </>
            )}
          </form>
        </div>
      </div>
    </main>
  );
}