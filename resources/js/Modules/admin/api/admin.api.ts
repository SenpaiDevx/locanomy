import { http } from "@/Common/Lib/api";
import { AxiosError } from "axios";
import type { RegisterAdminDTO, ApiResult, ApiError } from "@/Modules/admin/types"

export const SetupAdminPost = async (payload: RegisterAdminDTO): 
 Promise<ApiResult<RegisterAdminDTO, RegisterAdminDTO>> => {
    try {
        const response = await http.post<RegisterAdminDTO>('setup', { ...payload })
        
        return { success : true, data : response.data}
    } catch (err) {
        const error = err as AxiosError<ApiError<RegisterAdminDTO>>;

        if (error.response?.status === 422) {
            return {
                success : false,
                error: error.response.data
            }
        }
       
        return {
            success : false,
            error: {
                message: error.response?.data?.message ?? 'An unexpected error occurred.',
                errors: error.response?.data as any
            },
        };
    }

}