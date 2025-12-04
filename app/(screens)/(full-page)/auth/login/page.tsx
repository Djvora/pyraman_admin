"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";
import { InputText } from "primereact/inputtext";
import { Password } from "primereact/password";
import { Checkbox } from "primereact/checkbox";
import { Button } from "primereact/button";
import { useRouter } from "next/navigation";
import { authService } from "@/app/services/auth.service";
import { Toast } from "primereact/toast";
import { classNames } from "primereact/utils";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import "../style/auth.scss";
import { useForm, Controller } from "react-hook-form";
import Cookies from "js-cookie";
import Link from "next/link";
const loginSchema = z.object({
  email: z.string().nonempty("This is a mandatory field.")
    .email("Please enter a valid email."),
  password: z.string().min(1, "This is a mandatory field."),
  rememberMe: z.boolean().optional(),
});
type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const toast = useRef<Toast>(null);
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    formState: { errors },
    watch,
    control,
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    mode: "onBlur",
    defaultValues: {
      email: "",
      password: "",
      rememberMe: false,
    },
  });
  useEffect(() => {
    const cookie = Cookies.get("login_data");
    if (cookie) {
      const loginData = cookie ? JSON.parse(atob(cookie)) : null;
      const savedEmail = loginData.email ? loginData.email : "";
      const savedPassword = loginData.password ? loginData.password : "";
      const savedRemember: boolean = loginData.rememberMe ? loginData.rememberMe : "";
      if (savedRemember) {
        setValue("rememberMe", true);
        if (savedEmail) setValue("email", savedEmail);
        if (savedPassword) setValue("password", savedPassword);

      }
    }
  }, [setValue]);
  const onSubmit = async (data: LoginForm) => {
    setLoading(true);

    try {
      const res = await authService.login(data);
      if (data.rememberMe) {
        const email = data.email;
        const password = data.password;
        const LoginData = JSON.stringify({
          email: email,
          password: password,
          rememberMe: true,
        });
        Cookies.set("login_data", btoa(LoginData), { expires: 7, secure: true });
      } else {
        Cookies.remove("login_data");
      }
      localStorage.setItem("UserId", res.data.userID);
      localStorage.setItem("UserName", res.data.firstname + " " + res.data.lastname);
      Cookies.set("accesstoken", res.data.access_token, {
        secure: true,           // HTTPS only
        sameSite: "none",       // allow cross-site
        path: "/",              // root-level cookie
        expires: new Date(res.data.expiration), // or a number (days)
      });
      toast.current?.show({
        severity: "success",
        summary: "Successfully Logged In",
        life: 1000,
      });
      router.push("/");
    } catch (err: any) {
      if (err.response?.data?.errors) {
        const serverErrors = err.response.data.errors;

        if (serverErrors.Email) {
          setError("email", { message: serverErrors.Email[0] });
        }
        if (serverErrors.Password) {
          setError("password", { message: serverErrors.Password[0] });
        }
        return;
      }
      const errorMsg =
        (err?.response?.data?.message as string)?.replace(/^"|"$/g, "") ||
        err?.message?.replace(/^"|"$/g, "") ||
        "Login failed. Please try again.";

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
            <div className="logologin">
              <Image
                src="/assets/images/pyraman-logo.png"
                alt="Pyraman Logo"
                width={249}
                height={55}
                priority
              />
            </div>

            <p className="welcome-text mb-3">Hello, Welcome Back</p>

            {/* FORM TAG ADDED HERE */}
            <form onSubmit={handleSubmit(onSubmit)}>

              {/* EMAIL */}
              <div className="form-group mb-4">
                <span className="icon-left pi pi-user"></span>

                <InputText
                  placeholder="Enter Email"
                  keyfilter={/^\S*$/}
                  className={classNames({
                    "p-invalid": !!errors.email,
                  })}
                  {...register("email")}
                />
                {errors.email && (
                  <small className="p-error">{errors.email.message}</small>
                )}
              </div>

              {/* PASSWORD */}
              <div className="form-group mb-3">
                <span className="icon-left pi pi-key"></span>

                <Controller
                  name="password"
                  control={control}
                  render={({ field }) => (
                    <Password
                      {...field}
                      placeholder="Enter Password"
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

              {/* REMEMBER + FORGOT */}
              <div className="form-row-between mb-5">
                <div className="remember-row">
                  <Controller
                    name="rememberMe"
                    control={control}
                    render={({ field }) => (
                      <Checkbox
                        inputId="rememberMe"
                        checked={field.value ?? false}
                        onChange={(e) => field.onChange(e.checked)}
                      />
                    )}
                  />
                  <label className="remember-label">Remember me</label>
                </div>

                <a href="#" className="forgot-link">
                  Forgot Password
                </a>
              </div>

              {/* LOGIN BUTTON */}
              <Button
                type="submit"
                label="Login"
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
