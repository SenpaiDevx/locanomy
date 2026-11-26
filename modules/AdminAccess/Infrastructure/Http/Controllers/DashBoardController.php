<?php

namespace Modules\AdminAccess\Infrastructure\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\{Inertia, Response};
use Illuminate\Http\JsonResponse;
use Illuminate\Routing\Controller;
use Illuminate\Http\RedirectResponse;


final class DashBoardController extends Controller
{
    public function __construct()
    {
    }


    public function index(): Response
    {
        return Inertia::render('admin/admin.dashboard.page');
    }

    public function store()
    {
        // 
    }
}