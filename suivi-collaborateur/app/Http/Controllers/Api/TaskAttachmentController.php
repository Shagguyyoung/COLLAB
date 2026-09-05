<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Task;
use App\Models\TaskAttachment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;

class TaskAttachmentController extends Controller
{
    public function index(Task $task)
    {
        $this->authorize('view', $task);

        $fichiers = $task->attachments()->with('uploadedBy:id,name')->latest()->get()->map(fn ($f) => [
            'id' => $f->id,
            'nom' => $f->nom_original,
            'taille' => $f->taille,
            'url' => Storage::url($f->chemin),
            'uploaded_by' => $f->uploadedBy->name,
            'created_at' => $f->created_at->toIso8601String(),
        ]);

        return response()->json(['data' => $fichiers]);
    }

    public function store(Request $request, Task $task)
    {
        $this->authorize('manageAttachments', $task);

        $request->validate([
            'fichier' => 'required|file|max:10240', // 10 Mo max
        ]);

        $fichier = $request->file('fichier');
        $chemin = $fichier->store('taches/' . $task->id, 'public');

        $attachment = TaskAttachment::create([
            'task_id' => $task->id,
            'uploaded_by' => Auth::id(),
            'nom_original' => $fichier->getClientOriginalName(),
            'chemin' => $chemin,
            'taille' => $fichier->getSize(),
            'type_mime' => $fichier->getMimeType(),
        ]);

        return response()->json([
            'id' => $attachment->id,
            'nom' => $attachment->nom_original,
            'taille' => $attachment->taille,
            'url' => Storage::url($attachment->chemin),
            'uploaded_by' => Auth::user()->name,
            'created_at' => $attachment->created_at->toIso8601String(),
        ], 201);
    }

    public function destroy(Task $task, TaskAttachment $attachment)
    {
        $this->authorize('manageAttachments', $task);

        abort_if($attachment->task_id !== $task->id, 404);

        Storage::disk('public')->delete($attachment->chemin);
        $attachment->delete();

        return response()->json(['message' => 'Fichier supprimé.']);
    }
}