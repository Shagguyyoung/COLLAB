<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\PointageResource;
use App\Models\Pointage;
use App\Models\User;
use App\Services\QrPointage;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class PointageController extends Controller
{
    public function __construct(private QrPointage $qr) {}

    /**
     * Code affiché par l'écran d'entrée. Pas de compte utilisateur sur
     * cet écran : il s'identifie avec sa propre clé.
     */
    public function ecran(Request $request)
    {
        abort_unless(
            hash_equals($this->qr->cleEcran(), (string) $request->header('X-Cle-Ecran')),
            403,
            'Écran non autorisé.'
        );

        return response()->json([
            'code' => $this->qr->codeActuel(),
            'expire_dans' => $this->qr->expireDans(),
        ])->header('Cache-Control', 'no-store');
    }

    public function cleEcran()
    {
        $this->authorize('gererEcran', Pointage::class);

        return response()->json(['cle' => $this->qr->cleEcran()]);
    }

    public function aujourdhui()
    {
        return response()->json($this->etatDuJour(Auth::user()));
    }

    public function store(Request $request)
    {
        $user = Auth::user();

        $valide = $request->validate([
            'code' => 'required|string|max:100',
            'type' => 'required|in:arrivee,depart',
        ]);

        if (! $this->qr->estValide($valide['code'])) {
            throw ValidationException::withMessages([
                'code' => ["QR code expiré. Scanne celui affiché à l'écran."],
            ]);
        }

        $valide['type'] === 'arrivee'
            ? $this->pointerArrivee($user)
            : $this->pointerDepart($user);

        return response()->json($this->etatDuJour($user));
    }

    /**
     * Historique personnel, un mois à la fois.
     */
    public function index(Request $request)
    {
        $valide = $request->validate(['mois' => 'nullable|date_format:Y-m']);
        $debut = Carbon::createFromFormat('!Y-m', $valide['mois'] ?? now()->format('Y-m'));

        $pointages = Pointage::with('corrections.auteur')
            ->where('user_id', Auth::id())
            ->whereDate('date', '>=', $debut->toDateString())
            ->whereDate('date', '<=', $debut->copy()->endOfMonth()->toDateString())
            ->orderByDesc('date')
            ->get();

        return PointageResource::collection($pointages);
    }

    /**
     * Situation de l'équipe pour une journée, y compris ceux qui n'ont pas pointé.
     */
    public function equipe(Request $request)
    {
        $this->authorize('voirEquipe', Pointage::class);

        $valide = $request->validate(['date' => 'nullable|date_format:Y-m-d']);
        $date = $valide['date'] ?? now()->toDateString();
        $user = Auth::user();

        $pointages = Pointage::with('corrections.auteur')
            ->whereDate('date', $date)
            ->get()
            ->keyBy('user_id');

        // Un compte désactivé depuis reste visible les jours où il a pointé.
        $membres = User::with('departement:id,nom')
            ->where(fn ($q) => $q->where('actif', true)->orWhereIn('id', $pointages->keys()))
            ->when(
                ! $user->can('taches.voir_toutes'),
                fn ($q) => $q->where('departement_id', $user->departement_id)
            )
            ->orderBy('name')
            ->get();

        return response()->json([
            'date' => $date,
            'data' => $membres->map(fn ($m) => [
                'id' => $m->id,
                'name' => $m->name,
                'departement' => $m->departement?->nom,
                'peut_corriger' => $user->can('corriger', [Pointage::class, $m]),
                'pointage' => $pointages->has($m->id)
                    ? new PointageResource($pointages[$m->id])
                    : null,
            ]),
        ]);
    }

    /**
     * Corrige un pointage, ou le crée s'il a été oublié.
     */
    public function corriger(Request $request)
    {
        $valide = $request->validate([
            'user_id' => 'required|integer|exists:users,id',
            'date' => 'required|date_format:Y-m-d|before_or_equal:today',
            'heure_arrivee' => 'required|date_format:H:i',
            'heure_depart' => 'nullable|date_format:H:i|after:heure_arrivee',
            'motif' => 'required|string|max:500',
        ]);

        $this->authorize('corriger', [Pointage::class, User::findOrFail($valide['user_id'])]);

        $arrivee = Carbon::parse($valide['date'] . ' ' . $valide['heure_arrivee']);
        $depart = isset($valide['heure_depart'])
            ? Carbon::parse($valide['date'] . ' ' . $valide['heure_depart'])
            : null;

        foreach (['heure_arrivee' => $arrivee, 'heure_depart' => $depart] as $champ => $heure) {
            if ($heure?->isFuture()) {
                throw ValidationException::withMessages([$champ => ["Cette heure n'est pas encore passée."]]);
            }
        }

        $pointage = DB::transaction(function () use ($valide, $arrivee, $depart) {
            $pointage = Pointage::where('user_id', $valide['user_id'])
                ->whereDate('date', $valide['date'])
                ->lockForUpdate()
                ->first() ?? new Pointage(['user_id' => $valide['user_id'], 'date' => $valide['date']]);

            $ancienneArrivee = $pointage->heure_arrivee;
            $ancienDepart = $pointage->heure_depart;

            $pointage->fill([
                'heure_arrivee' => $arrivee,
                'heure_depart' => $depart,
                'retard_minutes' => Pointage::calculerRetard($arrivee),
            ])->save();

            $pointage->corrections()->create([
                'corrige_par' => Auth::id(),
                'motif' => $valide['motif'],
                'ancienne_arrivee' => $ancienneArrivee,
                'ancien_depart' => $ancienDepart,
                'nouvelle_arrivee' => $arrivee,
                'nouveau_depart' => $depart,
                'created_at' => now(),
            ]);

            return $pointage;
        });

        return new PointageResource($pointage->load('corrections.auteur'));
    }

    private function pointerArrivee(User $user): void
    {
        $maintenant = now();

        try {
            Pointage::create([
                'user_id' => $user->id,
                'date' => $maintenant->toDateString(),
                'heure_arrivee' => $maintenant,
                'retard_minutes' => Pointage::calculerRetard($maintenant),
            ]);
        } catch (UniqueConstraintViolationException) {
            abort(409, "Ton arrivée est déjà pointée aujourd'hui.");
        }
    }

    private function pointerDepart(User $user): void
    {
        // Une seule requête : deux envois simultanés ne peuvent pas s'écraser.
        $modifies = Pointage::where('user_id', $user->id)
            ->whereDate('date', now()->toDateString())
            ->whereNull('heure_depart')
            ->update(['heure_depart' => now()]);

        abort_if($modifies === 0, 409, "Aucune arrivée en cours aujourd'hui.");
    }

    private function etatDuJour(User $user): array
    {
        $pointage = Pointage::with('corrections.auteur')
            ->where('user_id', $user->id)
            ->whereDate('date', now()->toDateString())
            ->first();

        return [
            'date' => now()->toDateString(),
            'heure_debut' => config('pointage.heure_debut'),
            'tolerance_minutes' => config('pointage.tolerance_minutes'),
            'pointage' => $pointage ? new PointageResource($pointage) : null,
        ];
    }
}
