"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { authService } from "@/app/services/auth.service";
import { Toast } from "primereact/toast";
import { classNames } from "primereact/utils";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import "../../style/auth.scss";
import { Controller, useForm } from "react-hook-form";
import { Password } from "primereact/password";
import { ProgressSpinner } from "primereact/progressspinner";

const strongPasswordRegex =
    /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=!~*_-])(?=\S+$).{8,16}$/;

const loginSchema = z
    .object({
        userId: z.string().nonempty("User ID is required"),
        password: z
            .string()
            .min(8, "It must be 8–16 characters long.")
            .max(16, "It must be 8–16 characters long.")
            .regex(
                strongPasswordRegex,
                "It must be include uppercase, lowercase, number & special character—and no spaces."
            ),

        confirmPassWord: z
            .string()
            .min(8, "It must be 8–16 characters long.")
            .max(16, "It must be 8–16 characters long.")
            .regex(
                strongPasswordRegex,
                "It must be include uppercase, lowercase, number & special character—and no spaces."
            ),
    })
    .refine((data) => data.password === data.confirmPassWord, {
        message: "Password and Confirm Password do not match.",
        path: ["confirmPassWord"],
    });


type form = z.infer<typeof loginSchema>;

export default function ForgotPassword() {
    const toast = useRef<Toast>(null);
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const { token } = useParams();
    const queryParams = useSearchParams();
    const expireTime = queryParams.get("expireTime");
    const hash = queryParams.get("hash");
    const [isLinkExpired, setCheckLinkExpiry] = useState(false);
    const [checkUserDisabled, setCheckUserDisabled] = useState(false);
      useEffect(() => {
        checkLink();
    }, []);
     const checkLink = async () => {
        if(!token || !expireTime || !hash) {
         router.replace("/notfound");
            return;
        }
        setLoading(true);
        try {
           
            const res = await authService.getUserById(token as string, expireTime!, hash!);

            if (res?.data) {
                const user = res.data;
                if (!user.isEnabled) {
                    setCheckUserDisabled(false);
                    setCheckLinkExpiry(true);
                } else {
                    if (user.isPasswordReset && hash === user.passwordResetLinkHash) {
                        setCheckLinkExpiry(false);
                    } else {
                        setCheckLinkExpiry(true);
                    }
                }
                 setValue("userId", user.userId ?? user.id ?? ""); 
            } else {
                setCheckLinkExpiry(true);
            }
        } catch {
            toast.current?.show({
                severity: "error",
                summary: "Error",
                detail: "Oops! Something went wrong. Please contact your administrator.",
            });
        }
        setLoading(false);
    };
    const {
        handleSubmit,
        setError,
        control,
        formState: { errors },
        setValue,
    } = useForm<form>({
        resolver: zodResolver(loginSchema),
        mode: "onBlur",
        defaultValues: {
            password: "",
            confirmPassWord: "",
            userId: "",
        },
    });

    const onSubmit = async (data: form) => {
        setLoading(true);

        try {
            const res = await authService.reset_password(data,token);
            if(res.data.message.includes("Your current password and new password are the same.")) {
                setCheckLinkExpiry(false);
                setLoading(false);
                
                toast.current?.show({
                severity: "error",
                summary: "Error",
                detail: "Your current password and new password are the same.",
                life: 1500,
                
            });
            return;
            }
            toast.current?.show({
                severity: "success",
                summary: "Success",
                detail: "Reset link sent to your email.",
                life: 1500,
            });

            setTimeout(() => router.push("/"), 1500);
        } catch (err: any) {
            if (err.response?.data?.errors) {
                const serverErrors = err.response.data.errors;

                if (serverErrors.Password) {
                    setError("password", { message: serverErrors.Password[0] });
                }
                if (serverErrors.ConfirmPassword) {
                    setError("confirmPassWord", { message: serverErrors.ConfirmPassword[0] });
                }
                setLoading(false);
                return;
            }

            const errorMsg =
                err?.response?.data?.message?.replace(/^"|"$/g, "") ||
                err?.message ||
                "Something went wrong.";

            toast.current?.show({
                severity: "error",
                summary: "Error",
                detail: errorMsg,
                life: 2500,
            });
        }

        setLoading(false);
    };

    return (
        <div className="login-page-root">
            <Toast ref={toast} />
            <div className="loginrow">
                <div className="logincol">

                    {/* LEFT IMAGE */}
                    <div className="loginleftimg">
                        <Image
                            src="/assets/images/login-bg-img1.jpg"
                            alt="login background"
                            fill
                            priority
                            style={{ objectFit: "cover" }}
                        />
                    </div>

                    {/* RIGHT FORM */}
                    <div className="loginfrm">
                      {!isLinkExpired?(<>
                      <div className="logologin mt-8">
                            <Image
                                src="/assets/images/pyraman-logo.png"
                                alt="Pyraman Logo"
                                width={249}
                                height={55}
                                priority
                            />
                        </div>

                        <form onSubmit={handleSubmit(onSubmit)}>

                            <p className="mb-2">Please enter your Email</p>

                            {/* EMAIL */}
                            <div className="form-group mb-3">
                                <span className="icon-left pi pi-key"></span>

                                <Controller
                                    name="password"
                                    control={control}
                                    render={({ field }) => (
                                        <Password
                                            {...field}
                                            placeholder="Enter New Password"
                                            feedback={false}
                                            keyfilter={/^\S*$/}
                                            toggleMask
                                            inputClassName={classNames({
                                                "p-invalid": !!errors.password,
                                            })}
                                        />
                                    )}
                                />

                                {errors.password && (
                                    <small className="p-error">{errors.password.message}</small>
                                )}
                            </div>
                            <div className="form-group mb-3">
                                <span className="icon-left pi pi-key"></span>

                                <Controller
                                    name="confirmPassWord"
                                    control={control}
                                    render={({ field }) => (
                                        <Password
                                            {...field}
                                            placeholder="Enter Confirm Password"
                                            feedback={false}
                                            keyfilter={/^\S*$/}
                                            toggleMask
                                            inputClassName={classNames({
                                                "p-invalid": !!errors.confirmPassWord,
                                            })}
                                        />
                                    )}
                                />

                                {errors.confirmPassWord && (
                                    <small className="p-error">{errors.confirmPassWord.message}</small>
                                )}
                            </div>


                            <Button
                                type="submit"
                                label="Submit"
                                className="login-btn"
                                loading={loading}
                                disabled={loading}
                            />
                        </form></>): <div> <span className="linkexpiredtext1">The Link You Followed Has Expired.</span>
                  <span className="linkexpiredtext2">Please Contact Your Administrator.</span></div>} 
                        

                       
                    </div>
                </div>
            </div>
        </div>
    );
}
