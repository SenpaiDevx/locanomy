import { QueryClient, queryOptions, useMutation, useQueryClient } from '@tanstack/react-query'
import type { RegisterAdminDTO, ApiResult } from "@/Modules/admin/types"
export class AdminQuery<TEntity> {
    constructor(
        private readonly queryClient: QueryClient,
        private readonly resource: string
    ) { }

    get keys() {
        return {
            all: [this.resource] as const
        }
    }


    useCreate<TInput, TResult extends ApiResult<TEntity, TEntity>>(request: (input: TInput) => Promise<TResult>) {
        return this.useSetup(request)
    }



    private useSetup<TInput, TResult extends { success: boolean }>(request: (input: TInput) => Promise<TResult>) {
        return useMutation({
            mutationFn: request,
            retry : 1,
            onSuccess: () => {
                this.queryClient.invalidateQueries({ queryKey: this.keys.all })
            }
        });
    }
}