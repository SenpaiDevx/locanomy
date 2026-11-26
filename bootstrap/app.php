<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Domain\Exceptions\DomainException;
use Modules\AdminAccess\Domain\Exceptions\PasswordPolicyViolationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__ . '/../routes/web.php',
        api: __DIR__ . '/../routes/api.php',
        commands: __DIR__ . '/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Safety-net renderable for any DomainException a controller
        // didn't explicitly catch (most do, for a response shape with
        // extra fields — see AuthController's catch blocks) — falls
        // back to httpStatus()'s per-exception-class default (see
        // Modules\Shared\Domain\Exceptions\DomainException) rather
        // than every future exception needing its own controller catch
        // just to avoid an unhandled 500.
    
        $shouldReturnJson = static fn(Request $request): bool => $request->is('/', '/*') || (
            $request->isMethod('POST') && $request->is('/setup')
        ) || $request->expectsJson();


        $exceptions->shouldRenderJsonWhen(
            static fn(Request $request, \Throwable $exceptions): bool => $shouldReturnJson($request)
        );


        $exceptions->render(
            function (DomainException $exception, Request $request) use ($shouldReturnJson) {
                if (!$shouldReturnJson($request)) {
                    return null;
                }

                $payload = [
                    'message' => $exception->getMessage(),
                    'error_code' => $exception->errorCode()
                ];

                if ($exception instanceof PasswordPolicyViolationException) {
                    $payload['errors'] = $exception->violations();
                }
                return response()->json($payload, $exception->httpStatus());
            }
        );
    })->create();

