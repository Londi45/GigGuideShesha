import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Alert, Button, Checkbox, Form, Input } from 'antd';
import { ILoginForm, useAuth } from '@shesha-io/reactjs';
import { URL_CHANGE_PASSWORD, URL_FORGOT_PASSWORD, URL_GIGS_PAGE, URL_JOIN_PAGE, URL_SIGN_IN_PAGE } from '@/routes';
import styles from './auth.module.css';

interface SignIn {
  userNameOrEmailAddress: string;
  password: string;
  rememberMe?: boolean;
}

const messageOf = (error: any): string => {
  const details = error?.response?.data?.error ?? error;
  return details?.details || details?.message || 'We could not sign you in. Check your connection, then try again.';
};

export const LoginForm = () => {
  const { loginUserAsync } = useAuth();
  const router = useRouter();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();

  const signIn = async (values: SignIn) => {
    setSending(true);
    setError(undefined);
    try {
      const input = {
        ...values,
        userNameOrEmailAddress: values.userNameOrEmailAddress.trim(),
        rememberMe: Boolean(values.rememberMe),
      };
      // Shesha's type says "username", but its backend expects "userNameOrEmailAddress".
      const { userProfile, url } = await loginUserAsync(input as unknown as ILoginForm);
      // Staff choose their own password the first time.
      router.push(userProfile.user?.requireChangePassword ? URL_CHANGE_PASSWORD : url);
    } catch (problem) {
      setError(messageOf(problem));
      setSending(false);
    }
  };

  return (
    <div className={styles.signIn}>
      <h1>Sign in</h1>
      {error && <Alert type="error" showIcon title={error} />}
      <Form layout="vertical" onFinish={signIn} requiredMark={false} size="large">
        <Form.Item
          name="userNameOrEmailAddress"
          label="Email address or username"
          rules={[{ required: true, whitespace: true, message: 'Enter your email address or username.' }]}
        >
          <Input autoComplete="username" autoFocus />
        </Form.Item>
        <Form.Item name="password" label="Password" rules={[{ required: true, message: 'Enter your password.' }]}>
          <Input.Password autoComplete="current-password" />
        </Form.Item>
        <div className={styles.options}>
          <Form.Item name="rememberMe" valuePropName="checked" noStyle><Checkbox>Remember me</Checkbox></Form.Item>
          <Link href={URL_FORGOT_PASSWORD}>Forgot your password?</Link>
        </div>
        <Button type="primary" htmlType="submit" block loading={sending}>Sign in</Button>
      </Form>
      <p>New here? <a href={URL_JOIN_PAGE}>List your club</a></p>
      <p>Going out? <a href={URL_SIGN_IN_PAGE}>Sign in as a customer</a>, or just <a href={URL_GIGS_PAGE}>see what&apos;s on</a>.</p>
    </div>
  );
};
