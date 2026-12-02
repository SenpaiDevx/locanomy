<?php

use App\Http\Middleware\HandleInertiaRequests;
use App\Domain\Exceptions\DomainException;
use Modules\AdminAccess\Infrastructure\ExceptionHandling\AdminExceptionHandler;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;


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
    

        $shouldReturnJson = static fn(Request $request): bool => $request->is('/')
            || ($request->isMethod('POST') && $request->is('setup'))
            || $request->expectsJson();


        $exceptions->shouldRenderJsonWhen($shouldReturnJson);
        AdminExceptionHandler::register($exceptions, $shouldReturnJson);

        $exceptions->render(
            function (DomainException $exception, Request $request) use ($shouldReturnJson) {
                if (!$shouldReturnJson($request)) {
                    return null;
                }
                
                return response()->json([
                    'message' => $exception->getMessage(),
                    'error_code' => $exception->errorCode(),
                ], $exception->httpStatus());
            }
        );
    })->create();

