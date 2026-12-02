<?php

namespace Modules\AdminAccess\Infrastructure\ExceptionHandling;

use Closure;
use Illuminate\Foundation\Configuration\Exceptions;
use Modules\AdminAccess\Domain\Exceptions\PasswordPolicyViolationException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
final class AdminExceptionHandler
{

    /** @param Closure(Request): bool $shouldReturnJson */
    public static function register(Exceptions $exceptions, Closure $shouldReturnJson): void
    {

        $exceptions->dontReport([PasswordPolicyViolationException::class]);

        $exceptions->render(static function (PasswordPolicyViolationException $exception, Request $request) use ($shouldReturnJson): ?JsonResponse {
            if (!$shouldReturnJson($request))
                return null;

            $payload = array_map(
                self::passwordRuleMessage(...),
                $exception->violations()
            );
             
            return response()->json([
                'message' => $exception->getMessage(),
                'error_code' => $exception->errorCode(),
                'errors' => ['password' => $payload],
            ], $exception->httpStatus());
        });
    }

    public static function passwordRuleMessage(string $rule): string
    {
        $min_length = \sprintf(
            'Use at least %d characters.',
            config('admin_access.password.min_length'),
        );
        return match ($rule) {
            'min_length' => $min_length,
            'uppercase' => 'Include an uppercase letter Tite.',
            'lowercase' => 'Include a lowercase letter.',
            'digit' => 'Include a number.',
            'special_char' => 'Include a special character.',
            'breached' => 'Choose a password that has not appeared in a known data breach.',
            'reused_password' => 'Choose a password you have not used recently.',
            default => 'Choose a password that meets the password policy.',
        };
    }
}