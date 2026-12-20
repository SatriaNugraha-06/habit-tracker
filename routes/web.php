<?php

use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\CalendarController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\FocusController;
use App\Http\Controllers\GoalController;
use App\Http\Controllers\HabitController;
use App\Http\Controllers\LearningController;
use App\Http\Controllers\NoteController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\PlannerController;
use App\Http\Controllers\SettingsController;
use Illuminate\Support\Facades\Route;

// Tidak ada registrasi publik: akun pertama dibuat lewat seeder (lihat README).
Route::middleware('guest')->group(function () {
    Route::get('/login', [LoginController::class, 'create'])->name('login');
    Route::post('/login', [LoginController::class, 'store'])->middleware('throttle:20,1');
});

Route::middleware('auth')->group(function () {
    Route::post('/logout', [LoginController::class, 'destroy'])->name('logout');
    Route::get('/', DashboardController::class)->name('dashboard');

    Route::resource('learning', LearningController::class)->parameters(['learning' => 'activity'])->only(['index', 'store', 'update', 'destroy']);

    Route::resource('habits', HabitController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::post('/habits/{habit}/log', [HabitController::class, 'log']);

    Route::resource('goals', GoalController::class)->only(['index', 'store', 'update', 'destroy']);
    Route::post('/goals/{goal}/progress', [GoalController::class, 'progress']);
    Route::post('/goals/{goal}/milestones', [GoalController::class, 'storeMilestone']);
    Route::patch('/milestones/{milestone}', [GoalController::class, 'toggleMilestone']);
    Route::delete('/milestones/{milestone}', [GoalController::class, 'destroyMilestone']);

    Route::resource('planner', PlannerController::class)->parameters(['planner' => 'schedule'])->only(['index', 'store', 'update', 'destroy']);
    Route::patch('/planner/{schedule}/status', [PlannerController::class, 'status']);

    Route::get('/focus', [FocusController::class, 'index'])->name('focus');
    Route::post('/focus/start', [FocusController::class, 'start']);
    Route::post('/focus/{session}/pause', [FocusController::class, 'pause']);
    Route::post('/focus/{session}/resume', [FocusController::class, 'resume']);
    Route::post('/focus/{session}/cancel', [FocusController::class, 'cancel']);
    Route::post('/focus/{session}/complete', [FocusController::class, 'complete']);

    Route::resource('notes', NoteController::class)->parameters(['notes' => 'note'])->only(['index', 'store', 'update', 'destroy']);
    Route::get('/calendar', [CalendarController::class, 'index'])->name('calendar');
    Route::get('/analytics', AnalyticsController::class)->name('analytics');

    Route::get('/notifications', [NotificationController::class, 'index'])->name('notifications');
    Route::post('/notifications/read-all', [NotificationController::class, 'readAll']);
    Route::patch('/notifications/{notification}/read', [NotificationController::class, 'read']);
    Route::post('/notifications/{notification}/snooze', [NotificationController::class, 'snooze']);
    Route::delete('/notifications/{notification}', [NotificationController::class, 'destroy']);

    Route::get('/settings', [SettingsController::class, 'edit'])->name('settings');
    Route::patch('/settings/profile', [SettingsController::class, 'profile']);
    Route::put('/settings/password', [SettingsController::class, 'password']);
    Route::patch('/settings/preferences', [SettingsController::class, 'preferences']);
    Route::patch('/settings/theme', [SettingsController::class, 'theme']);
});
