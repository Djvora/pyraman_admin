"use client";

import React, { useState, useRef } from "react";
import Image from "next/image";
import { InputText } from "primereact/inputtext";
import { Button } from "primereact/button";
import { useRouter } from "next/navigation";
import { authService } from "@/app/services/auth.service";
import { Toast } from "primereact/toast";
import { classNames } from "primereact/utils";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import "../style/auth.scss";
import { useForm } from "react-hook-form";

const loginSchema = z.object({
    email: z.string().nonempty("This is a mandatory field.")
        .email("Please enter a valid email."),
});

type form = z.infer<typeof loginSchema>;

export default function ForgotPassword() {
    const toast = useRef<Toast>(null);
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors },
    } = useForm<form>({
        resolver: zodResolver(loginSchema),
        mode: "onBlur",
        defaultValues: {
            email: "",
        },
    });

    const onSubmit = async (data: form) => {
        setLoading(true);

        try {
            const res = await authService.forgot_password(data);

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

                if (serverErrors.Email) {
                    setError("email", { message: serverErrors.Email[0] });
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
                            <div className="form-group mb-4">
                                <span className="icon-left pi pi-user"></span>

                                <InputText
                                    placeholder="Enter Email"
                                    className={classNames({
                                        "p-invalid": !!errors.email,
                                    })}
                                    {...register("email")}
                                />

                                {errors.email && (
                                    <small className="p-error">{errors.email.message}</small>
                                )}
                            </div>

                            <Button
                                type="submit"
                                label="Submit"
                                className="login-btn"
                                loading={loading}
                                disabled={loading}
                            />
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
