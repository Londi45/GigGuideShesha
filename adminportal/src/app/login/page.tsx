"use client";

import React from "react";
import {
  ConfigurableForm,
  PageWithLayout,
} from "@shesha-io/reactjs";
import { ACTIVE_LOGIN } from "@/app-constants/layout";
import { AuthPage } from "@/components/auth/AuthPage";

interface IProps {}

const Login: PageWithLayout<IProps> = () => (
  <AuthPage scene="stage" about="Manage your clubs and events in one place.">
    <ConfigurableForm
      mode={"edit"}
      formId={ACTIVE_LOGIN}
    />
    <a href="/gigs" style={{ textAlign: "center" }}>Looking for a gig? No sign-in needed.</a>
  </AuthPage>
);

export default Login;
