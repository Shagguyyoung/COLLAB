<?php

namespace App\Services;

/**
 * QR code tournant de l'écran d'entrée. Le code est un numéro de créneau
 * signé avec APP_KEY : rien à stocker, et impossible à fabriquer sans la clé.
 */
class QrPointage
{
    public function codeActuel(): string
    {
        return $this->codePour($this->creneau());
    }

    public function expireDans(): int
    {
        $duree = config('pointage.qr_duree_secondes');

        return $duree - (now()->getTimestamp() % $duree);
    }

    public function estValide(string $code): bool
    {
        $creneau = $this->creneau();

        return hash_equals($this->codePour($creneau), $code)
            || hash_equals($this->codePour($creneau - 1), $code);
    }

    public function cleEcran(): string
    {
        return config('pointage.cle_ecran') ?: $this->signer('ecran-pointage');
    }

    private function creneau(): int
    {
        return intdiv(now()->getTimestamp(), config('pointage.qr_duree_secondes'));
    }

    private function codePour(int $creneau): string
    {
        return $creneau . '.' . $this->signer('qr-pointage|' . $creneau);
    }

    private function signer(string $valeur): string
    {
        return substr(hash_hmac('sha256', $valeur, config('app.key')), 0, 32);
    }
}
