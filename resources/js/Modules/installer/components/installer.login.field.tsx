
import React from "react";
import { router } from '@inertiajs/react';
import { useQueryClient } from '@tanstack/react-query';
import TextField from "@mui/material/TextField";
import FormControl from "@mui/material/FormControl";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";
import Visibility from "@mui/icons-material/Visibility"
import VisibilityOff from "@mui/icons-material/VisibilityOff"
import Mail from "@mui/icons-material/Mail"
import Lock from "@mui/icons-material/Lock"
import PeopleAltRounded from "@mui/icons-material/PeopleAltRounded"
import { FormProvider, useForm } from "react-hook-form";
import { InstallerAPI } from "@/Modules/installer/api/installer.api";
import { InstallerQuery } from "@/Modules/installer/hooks/installer.query/installer.query";
import InstallerLoading from "./installer.loading";
import type { RegisterAdminDTO } from "@/Modules/installer/types"
export default function InstallerLoginField({ to = '/' }: { to?: string }): React.ReactNode {
    const queryClient = useQueryClient()
    const admin_setup = new InstallerQuery<RegisterAdminDTO>(queryClient, 'setup')
    const { mutate, isPending, isSuccess } = admin_setup.useCreate(InstallerAPI)
    const method = useForm<RegisterAdminDTO>({
        mode: 'onSubmit',
        defaultValues: {
            name: '',
            email: 'hi@hectastudio.in',
            password: '',
            password_confirmation: ''
        }
    })

    const { register, formState: { errors }, watch, setError } = method
    const [showPassword, setShowPassword] = React.useState(false);
    const [isDisabled, setDisabled] = React.useState<{ disabled : boolean}>({
        disabled : false
    });
    const handleSubmit = async (data: RegisterAdminDTO) => {
        mutate(data, {
            onSuccess: (result) => {
                if (result.success) {
                    router.visit(to, { replace: true })
                    setDisabled({ disabled : true})
                    return
                }

                setDisabled({ disabled : false })
                for (const [field, messages] of Object.entries(result.error.errors)) {
                    setError(field as keyof RegisterAdminDTO, {
                        type: 'server',
                        message: messages.join(' '),
                    });
                }
            },
            onError: (err) => {
                console.log(err)
                setError('root', { type: 'server', message: 'Request' })
            }
        })
    }
    const inputSx = {
        "& .MuiOutlinedInput-root": {
            borderRadius: "12px",
            backgroundColor: { xs: "rgba(255,255,255,0.06)", sm: "#FAFAF9", md: "#FAFAF9" },
            "& fieldset": {
                borderColor: { xs: "rgba(255,255,255,0.18)", sm: "#E7E5E4", md: "#E7E5E4" },
            },
            "&:hover fieldset": {
                borderColor: { xs: "rgba(255,255,255,0.32)", sm: "#D6D3D1", md: "#D6D3D1" },
            },
            "&.Mui-focused fieldset": {
                borderColor: "#EA6A2B",
                borderWidth: "1.5px",
            },
        },
        "& .MuiInputBase-input": {
            color: { xs: "#FFFFFF", sm: "#1C1917", md: "#1C1917", },
            fontSize: "0.9rem",
            padding: "14px 14px",
        },
        "& .MuiInputBase-input::placeholder": {
            color: { xs: "rgba(255,255,255,0.45)", sm: "#A8A29E", md: "#A8A29E", },
            opacity: 1,
        },
        "& .MuiSvgIcon-root, & svg": {
            color: { xs: "rgba(255,255,255,0.5)", sm: "#A8A29E", md: "#A8A29E", },
        },
    };



    if (isPending) return <InstallerLoading />;
    return (
        <FormProvider {...method}>
            <form onSubmit={method.handleSubmit(handleSubmit)} className="flex flex-col gap-4">
                <FormControl>
                    <label className="mb-1.5 block text-xs font-medium text-white/70 md:text-stone-600">
                        Fullname
                    </label>
                    <TextField fullWidth size="small" placeholder="Your Fullname" type="text" value={watch('name')}
                        sx={inputSx} {...register('name', {
                            required: 'Admin Name is Required',
                            minLength: {
                                value: 7,
                                message: "Minimum of 7 character"
                            }
                        })}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <PeopleAltRounded sx={{ fontSize: 16, strokeWidth: 1.75 }} />
                                    </InputAdornment>
                                )
                            }
                        }}
                        error={!!errors.name}
                        helperText={errors ? errors.name?.message : ''}
                    />
                </FormControl>
                <FormControl>
                    <label className="mb-1.5 block text-xs font-medium text-white/70 md:text-stone-600">
                        Your email
                    </label>
                    <TextField fullWidth size="small" value={watch('email')}
                        placeholder="you@example.com" type="email" sx={inputSx}
                        {...register('email', {
                            required: "Email is required pls comply",
                            minLength: {
                                value: 12,
                                message: "Email is not less than 10 character"
                            },
                            pattern: {
                                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                message: "Invalid email address"
                            }
                        })}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Mail sx={{ fontSize: 16, strokeWidth: 1.75 }} />
                                    </InputAdornment>
                                ),
                                error: !!errors.email,
                            },
                        }}
                        helperText={errors ? errors.email?.message : ''}
                    />
                </FormControl>
                <FormControl>
                    <label className="mb-1.5 block text-xs font-medium text-white/70 md:text-stone-600">
                        Password
                    </label>
                    <TextField fullWidth size="small" value={watch('password')} placeholder="••••••••••"
                        type={showPassword ? "text" : "password"} sx={inputSx}
                        {...register('password', {
                            required: 'Password is required',
                            minLength: {
                                value: 8,
                                message: "Password must be 8 character"
                            }
                        })}
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Lock sx={{ fontSize: 16, strokeWidth: 1.75 }} />
                                    </InputAdornment>
                                ),
                                endAdornment: (
                                    <InputAdornment position="end">
                                        <IconButton size="small" onClick={() => setShowPassword((v) => !v)} edge="end" sx={{ color: "inherit" }}>
                                            {showPassword ? (
                                                <VisibilityOff sx={{ fontSize: 16, strokeWidth: 1.75 }} />
                                            ) : (
                                                <Visibility sx={{ fontSize: 16, strokeWidth: 1.75 }} />
                                            )}
                                        </IconButton>
                                    </InputAdornment>
                                ),
                                error: !!errors.password,
                            }
                        }}
                        helperText={errors ? errors.password?.message : ''}
                    />
                </FormControl>

                <FormControl>
                    <label className="mb-1.5 block text-xs font-medium text-white/70 md:text-stone-600">
                        Confirm password
                    </label>
                    <TextField fullWidth size="small" value={watch('password_confirmation')}
                        placeholder="••••••••••" type="password" sx={inputSx}
                        {...register('password_confirmation', {
                            required: "Password confirmation is required",
                            validate: (value) => {
                                return value === watch('password') || "Passwords do not match"
                            }
                        })}
                        helperText={
                            errors.password_confirmation && errors.password_confirmation.message
                        }
                        slotProps={{
                            input: {
                                startAdornment: (
                                    <InputAdornment position="start">
                                        <Lock sx={{ fontSize: 16, strokeWidth: 1.75 }} />
                                    </InputAdornment>
                                ),
                                error: !!errors.password_confirmation,
                            }
                        }}
                    />
                </FormControl>
                <button type="submit" {...isDisabled } className="mt-2 w-full rounded-full py-3 text-sm font-semibold text-white
                bg-orange-500 hover:bg-orange-600 active:bg-orange-700 shadow-[0_8px_20px_-6px_rgba(234,106,43,0.6)]
                transition-colors disabled:bg-gray-300 disabled:text-gray-500 disabled:shadow-none
                disabled:cursor-not-allowed disabled:hover:bg-gray-300 disabled:active:bg-gray-300">
                    Create new account
                </button>

            </form>
        </FormProvider>


    );

}