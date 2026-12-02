import { InstallerSetupLogin } from "./layouts/installer.setup.login";
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from "@/app";
export default function InstallerPage() {
    return (
        <QueryClientProvider client={queryClient}>
            <InstallerSetupLogin />
        </QueryClientProvider>
    );
}