<?php

namespace Modules\AdminAccess\Infrastructure\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\{Inertia, Response};
use Illuminate\Routing\Controller;
use Illuminate\Http\RedirectResponse;
use Modules\AdminAccess\Application\Actions\SetupWizardAction;
use Modules\AdminAccess\Application\DTOs\RegisterAdminDTO;
use Modules\AdminAccess\Application\Services\SessionService;
use Modules\AdminAccess\Domain\Exceptions\{
    PasswordPolicyViolationException,
    SystemAlreadyInstalledException
};
use Modules\AdminAccess\Infrastructure\Http\Requests\RegisterAdminRequest;
final class SetupWizardController extends Controller
{

    public function __construct(
        private readonly SetupWizardAction $setup,
        private readonly SessionService $sessions,
    ) {
    }
    public function show(): Response
    {
        return Inertia::render('admin/admin.page', ['to' => '/']);
    }

    public function store(RegisterAdminRequest $request): RedirectResponse
    {

        $admin = $this->setup->execute(RegisterAdminDTO::fromArray([
            'name' => $request->string('name')->toString(),
            'email' => $request->string('email')->toString(),
            'password' => $request->string('password')->toString(),
        ]));

        console_json([
            'section' => 'controller',
            'admin_id' => $admin->id
        ]);
        $this->sessions->startFor($admin->id, remember: false);
        $request->session()->save();

        return redirect()->route('admin_access.web.dashboard.show', [], 302);
    }

    public function warning(Request $request)
    {
        return Inertia::render('(error)/installed.warning')
            ->toResponse($request)->setStatusCode(403);
    }
}