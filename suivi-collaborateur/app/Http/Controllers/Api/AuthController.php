<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Connexion. Repose sur Sanctum en mode "SPA" : le front doit
     * d'abord appeler GET /sanctum/csrf-cookie avant ce endpoint.
     */
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        $message = 'Email ou mot de passe incorrect.';

        // La condition n'est évaluée qu'avec le bon mot de passe : l'état
        // d'un compte n'est donc pas révélé à quelqu'un qui tâtonne.
        $connecte = Auth::attemptWhen($credentials, function ($user) use (&$message) {
            if (! $user->actif) {
                $message = 'Ton compte est désactivé. Contacte un administrateur.';
            }

            return $user->actif;
        }, $request->boolean('remember'));

        if (! $connecte) {
            throw ValidationException::withMessages(['email' => [$message]]);
        }

        $request->session()->regenerate();

        return response()->json([
            'user' => $this->formatUser(Auth::user()),
        ]);
    }

    public function logout(Request $request)
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json(['message' => 'Déconnecté.']);
    }

    public function user(Request $request)
    {
        return response()->json([
            'user' => $this->formatUser($request->user()),
        ]);
    }

    private function formatUser($user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'role' => $user->role,
            'departement_id' => $user->departement_id,
            'permissions' => $user->getAllPermissions()->pluck('name'),
        ];
    }
}
