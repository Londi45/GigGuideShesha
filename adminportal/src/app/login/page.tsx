"use client";

import React from "react";
import { PageWithLayout } from "@shesha-io/reactjs";
import { AuthPage } from "@/components/auth/AuthPage";
import { LoginForm } from "@/components/auth/LoginForm";

interface IProps {}

const Login: PageWithLayout<IProps> = () => (
  <AuthPage scene="gigs" about="Your clubs, your nights, one place.">
    <LoginForm />
  </AuthPage>
);

export default Login;
