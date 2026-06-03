import { useState } from "react";
import { useForm } from "@inertiajs/react";

import {
    User,
    Lock,
    Eye,
    EyeOff,
    Loader2,
} from "lucide-react";

import logoUGEL from "@/assets/logo-ugel.png";

export default function Login() {

    const [showPassword, setShowPassword] = useState(false);

    const {
        data,
        setData,
        post,
        processing,
        errors,
    } = useForm({
        dni: "",
        password: "",
    });

    function submit(e) {
        e.preventDefault();
        post("/login");
    }

    return (

        <div className="min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-blue-700 via-sky-500 to-cyan-300 px-4">

            {/* EFECTOS */}
            <div className="absolute top-0 left-0 w-[500px] h-[500px] bg-cyan-200/20 rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-300/20 rounded-full blur-3xl"></div>

            {/* CARD */}
            <div className="relative w-full max-w-xl bg-white/90 backdrop-blur-xl rounded-[40px] shadow-2xl px-10 py-12">

                {/* LOGO */}
                <div className="flex justify-center mb-8">

                    <div className="w-40 h-40 bg-white rounded-full shadow-xl flex items-center justify-center p-5">

                        <img
                            src={logoUGEL}
                            alt="UGEL Tacna"
                            className="w-full h-full object-contain"
                        />

                    </div>

                </div>

                {/* TITULO */}
                <div className="text-center mb-10">

                    <h1 className="text-6xl font-extrabold text-slate-800 tracking-tight">
                        Pulso Regional
                    </h1>

                    <p className="text-slate-500 text-2xl mt-3">
                        Sistema de Evaluaciones Regionales
                    </p>

                </div>

                {/* FORM */}
                <form onSubmit={submit} className="space-y-6">

                    {/* DNI */}
                    <div>

                        <div className="flex items-center bg-white rounded-full overflow-hidden shadow-lg h-16">

                            {/* ICON */}
                            <div className="w-16 h-full bg-gradient-to-b from-blue-600 to-cyan-400 flex items-center justify-center">

                                <User className="text-white w-6 h-6" />

                            </div>

                            {/* INPUT */}
                            <input
                                type="text"
                                maxLength={8}
                                placeholder="Ingrese su DNI"
                                value={data.dni}
                                onChange={(e) =>
                                    setData(
                                        "dni",
                                        e.target.value.replace(/\D/g, "")
                                    )
                                }
                                className="flex-1 h-full px-5 text-xl text-slate-700 outline-none bg-transparent placeholder:text-slate-400 border-none focus:ring-0"
                            />

                        </div>

                        {errors.dni && (
                            <div className="text-red-500 mt-2 ml-3 text-sm">
                                {errors.dni}
                            </div>
                        )}

                    </div>

                    {/* PASSWORD */}
                    <div>

                        <div className="flex items-center bg-white rounded-full overflow-hidden shadow-lg h-16">

                            {/* ICON */}
                            <div className="w-16 h-full bg-gradient-to-b from-blue-600 to-cyan-400 flex items-center justify-center">

                                <Lock className="text-white w-6 h-6" />

                            </div>

                            {/* INPUT */}
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Ingrese su contraseña"
                                value={data.password}
                                onChange={(e) =>
                                    setData("password", e.target.value)
                                }
                                className="flex-1 h-full px-5 text-xl text-slate-700 outline-none bg-transparent placeholder:text-slate-400 border-none focus:ring-0"
                            />

                            {/* EYE */}
                            <button
                                type="button"
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                                className="px-5 text-slate-400 hover:text-slate-700 transition-all"
                            >

                                {showPassword ? (
                                    <EyeOff className="w-6 h-6" />
                                ) : (
                                    <Eye className="w-6 h-6" />
                                )}

                            </button>

                        </div>

                        {errors.password && (
                            <div className="text-red-500 mt-2 ml-3 text-sm">
                                {errors.password}
                            </div>
                        )}

                    </div>

                    {/* BOTON */}
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full h-20 rounded-full bg-gradient-to-r from-blue-700 to-cyan-400 text-white text-3xl font-bold shadow-xl hover:scale-[1.02] transition-all duration-300 flex items-center justify-center gap-4 mt-8"
                    >

                        {processing ? (
                            <>
                                <Loader2 className="animate-spin w-8 h-8" />
                                Ingresando...
                            </>
                        ) : (
                            <>
                                Ingresar
                                <span className="text-4xl">→</span>
                            </>
                        )}

                    </button>

                </form>

                {/* FOOTER */}
                <div className="text-center text-slate-400 text-xl mt-10">
                    © 2026 UGEL Tacna
                </div>

            </div>

        </div>

    );
}