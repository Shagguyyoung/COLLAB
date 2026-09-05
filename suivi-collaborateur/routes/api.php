<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\TaskController;
use App\Http\Controllers\Api\TimeEntryController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DepartementController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\UserController;
use App\Http\Controllers\Api\TaskAttachmentController;


Route::get('/dashboard', [DashboardController::class, 'index']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    Route::get('/taches', [TaskController::class, 'index']);
    Route::get('/taches/options-formulaire', [TaskController::class, 'formOptions']);
    Route::post('/taches', [TaskController::class, 'store']);
    Route::patch('/taches/{task}/statut', [TaskController::class, 'updateStatus']);

    Route::get('/temps', [TimeEntryController::class, 'index']);
    Route::get('/temps/options-formulaire', [TimeEntryController::class, 'formOptions']);
    Route::post('/temps', [TimeEntryController::class, 'store']);
    Route::delete('/temps/{timeEntry}', [TimeEntryController::class, 'destroy']);


    Route::get('/departements', [DepartementController::class, 'index']);
    Route::post('/departements', [DepartementController::class, 'store']);

    Route::get('/projects', [ProjectController::class, 'index']);
    Route::post('/projects', [ProjectController::class, 'store']);


    Route::get('/users', [UserController::class, 'index']);
    Route::patch('/departements/{departement}', [DepartementController::class, 'update']);
    Route::post('/users', [UserController::class, 'store']);
    Route::patch('/taches/{task}/assignation', [TaskController::class, 'reassign']);


    Route::get('/taches/{task}/fichiers', [TaskAttachmentController::class, 'index']);
    Route::post('/taches/{task}/fichiers', [TaskAttachmentController::class, 'store']);
    Route::delete('/taches/{task}/fichiers/{attachment}', [TaskAttachmentController::class, 'destroy']);

    Route::patch('/users/{user}/actif', [UserController::class, 'toggleActif']);
});