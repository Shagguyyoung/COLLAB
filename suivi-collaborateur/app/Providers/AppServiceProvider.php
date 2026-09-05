<?php

namespace App\Providers;

use App\Models\Project;
use App\Models\Task;
use App\Observers\TaskObserver;
use App\Policies\ProjectPolicy;
use App\Policies\TaskPolicy;
use Illuminate\Foundation\Support\Providers\EventServiceProvider as ServiceProvider;
// ... tes autres imports existants
use Illuminate\Support\Facades\Gate;

class AppServiceProvider extends ServiceProvider
{
    public function boot(): void
{
    Task::observe(TaskObserver::class);

    Gate::policy(Task::class, TaskPolicy::class);
    Gate::policy(Project::class, ProjectPolicy::class);
    Gate::policy(TimeEntry::class, TimeEntryPolicy::class);
}

}