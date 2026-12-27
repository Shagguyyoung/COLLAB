<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

/**
 * Coupe les sessions déjà ouvertes (y compris « Rester connecté »)
 * dès que le compte est désactivé. À placer après l'authentification.
 */
class VerifierCompteActif
{
    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()->actif) {
            return $next($request);
        }

        Auth::guard('web')->logout();

        if ($request->hasSession()) {
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return $request->expectsJson()
            ? response()->json(['message' => 'Compte désactivé.'], 401)
            : redirect()->route('login');
    }
}
