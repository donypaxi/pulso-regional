<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;
use App\Models\SchoolPersonal;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): string|null
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $institucion = null;

        if ($user) {
            if (in_array($user->id_role, [1, 2])) {
                $institucion = 'UGEL Tacna';
            }

            if ($user->id_role == 3) {
                $schoolPersonal = SchoolPersonal::with('school')
                    ->where('id_personal', $user->id_personal)
                    ->where('activo', 1)
                    ->first();

                $institucion = $schoolPersonal && $schoolPersonal->school
                    ? $schoolPersonal->school->school
                    : 'Sin institución';
            }
        }

        return array_merge(parent::share($request), [
            'auth' => [
                'user' => $user
                    ? [
                        'id' => $user->id_user,
                        'id_personal' => $user->id_personal,
                        'id_role' => $user->id_role,
                        'nombre' => optional($user->personal)->nombre,
                        'apellidos' => optional($user->personal)->apellidos,
                        'rol' => match ($user->id_role) {
                            1 => 'Administrador',
                            2 => 'Especialista',
                            3 => 'Director',
                            default => 'Sin rol',
                        },
                        'institucion' => $institucion,
                    ]
                    : null,
            ],

            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ]);
    }
}