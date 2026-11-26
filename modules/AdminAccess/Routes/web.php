<?php

use Illuminate\Support\Facades\Route;
use Modules\AdminAccess\Domain\Contracts\InstallationInterface;
use Modules\AdminAccess\Infrastructure\Http\Controllers\{
    SetupWizardController,
    DashBoardController
};
use Modules\AdminAccess\Infrastructure\Http\Middleware\{
    EnsureHttps,
    RedirectIfNotInstalled
};

use Illuminate\Http\Request;
use Inertia\Inertia;
/*
|--------------------------------------------------------------------------
| AdminAccess web routes
|--------------------------------------------------------------------------
| Explicitly wrapped in the 'web' middleware group — that is NOT implied
| just by living in a file named web.php. Laravel only auto-applies the
| 'web' group (sessions, CSRF, cookie encryption) to the *root*
| routes/web.php via its own bootstrap; this module's routes are loaded
| separately via AdminAccessServiceProvider::boot()'s loadRoutesFrom(),
| which is a plain require with no implicit middleware. Without this
| wrapper, the setup wizard's CSRF token and session-based auto-login
| would silently not work.
|
| Most of the admin panel is a JSON API (Routes/api.php) consumed by an
| SPA. The setup wizard is the exception — a "web installer pattern"
| needs a real server-rendered form, not a JSON endpoint, since it has
| to work before any frontend JS app can assume an installed backend
| exists to call.
*/

Route::middleware(['web', RedirectIfNotInstalled::class])
    ->prefix('/')
    ->name('admin_access.web.')
    ->group(function () {
        Route::middleware(['throttle:admin-setup', EnsureHttps::class])->group(function () {
            Route::controller(SetupWizardController::class)->group(function () {
                Route::get('setup', 'show')->name('setup.show');
                Route::post('setup', 'store')->name('setup.store');
                // Route::get('/setup/complete', 'warning')->name('setup.complete');
                Route::get('/setup/complete', function (InstallationInterface $installation) {
                    if ($installation->isInstalled()){
                        return Inertia::render('(error)/installed.warning')
                        ->toResponse(request())
                        ->setStatusCode(403);
                    }
                })->name('setup.complete');
            });

            Route::controller(DashBoardController::class)->group(function () {
                Route::get('/', 'index',)->name('dashboard.show');
            });
        });
    });

Route::fallback(fn() => abort(404));