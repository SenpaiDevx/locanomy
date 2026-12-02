import { http } from "@/Common/Lib/api";
import { AxiosError, isAxiosError } from "axios";
import type { RegisterAdminDTO, ApiResult, ApiError } from "@/Modules/installer/types"

type SetupErrorResponse = {
    message?: string;
    errors?: ApiError<RegisterAdminDTO>['errors'] | string[];
};

const passwordRules: Record<string, string> = {
    min_length: 'Use a longer password.',
    uppercase: 'Add an uppercase letter.',
    lowercase: 'Add a lowercase letter.',
    digit: 'Add a number.',
    special_char: 'Add a special character.',
    breached: 'Choose a password that has not appeared in a data breach.',
    reused_password: 'Choose a password you have not used recently.',
};


export const InstallerAPI = async (payload: RegisterAdminDTO):
    Promise<ApiResult<RegisterAdminDTO, RegisterAdminDTO>> => {
    try {
        const response = await http.post<RegisterAdminDTO>('setup', { ...payload })

        return { success: true, data: response.data }
    } catch (err) {
        const response = isAxiosError<SetupErrorResponse>(err) ? err.response : undefined;
        const message = response?.data?.message ?? 'An unexpected error occurred.';


        if (response?.status === 422) {
            const errors = response.data?.errors;

            return {
                success: false,
                error: {
                    message,
                    errors: Array.isArray(errors)
                        ? { password: errors.map((rule) => passwordRules[rule] ?? 'Choose a different password.') }
                        : (errors ?? {}),
                },
            };
        }

        return {
            success: false,
            error: { message, errors: {} },
        };
    }

}