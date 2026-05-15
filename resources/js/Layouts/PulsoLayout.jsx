import { useState } from "react";
import Sidebar from "@/Components/Sidebar";

export default function PulsoLayout({ title, children }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="h-screen w-full overflow-hidden bg-slate-100 flex">
      <Sidebar open={open} setOpen={setOpen} />

      <div className="flex-1 h-screen flex flex-col overflow-hidden">
        <header className="shrink-0 bg-white border-b border-slate-200">
          <div className="h-16 px-4 sm:px-6 flex items-center gap-3">
            <button
              onClick={() => setOpen(true)}
              className=" lg:hidden flex items-center justify-center w-10 h-10 rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
            >
              ☰
            </button>

            <div>
              <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
                {title}
              </h1>
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}