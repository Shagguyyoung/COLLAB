<?php

return [
    // Horaire unique de l'entreprise (HH:MM, dans le fuseau APP_TIMEZONE).
    'heure_debut' => env('POINTAGE_HEURE_DEBUT', '09:00'),

    // Minutes accordées après l'heure de début avant de compter un retard.
    'tolerance_minutes' => (int) env('POINTAGE_TOLERANCE_MINUTES', 15),

    // Durée d'affichage de chaque QR code. Le précédent reste accepté,
    // pour laisser le temps de confirmer sur le téléphone.
    'qr_duree_secondes' => max(5, (int) env('POINTAGE_QR_DUREE_SECONDES', 60)),

    // Clé d'accès de l'écran d'entrée. Vide : dérivée de APP_KEY.
    // La changer rend inutilisables les écrans déjà ouverts.
    'cle_ecran' => env('POINTAGE_CLE_ECRAN'),
];
