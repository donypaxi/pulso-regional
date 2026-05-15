<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Models\User;
use App\Models\Personal;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{

    public function login(Request $request)
    {
        $request->validate([
            'dni' => 'required',
            'password' => 'required',
        ]);

        $personal = Personal::where('dni', $request->dni)->first();
        

        if (!$personal) {
            return back()->withErrors([
                'dni' => 'DNI no encontrado'
            ]);
        }

        $user = User::where('id_personal', $personal->id_personal)->first();


        if (!$user) {
            return back()->withErrors([
                'dni' => 'No existe usuario asociado a este DNI'
            ]);
        }

        if (!Hash::check($request->password, $user->password)) {
            return back()->withErrors([
                'password' => 'Contraseña incorrecta'
            ]);
        }

        Auth::login($user);
        $request->session()->regenerate();

        return redirect('/dashboard');
    }

    


    public function logout(Request $request)
    {

        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect('/');
    }

}