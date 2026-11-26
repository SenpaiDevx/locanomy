import { AdminLoginLayout } from "./layouts/admin.login.layout";
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from "@/app";
export default function AdminPage() {
    return (
        <QueryClientProvider client={queryClient}>
            <AdminLoginLayout />
        </QueryClientProvider>
    );
}