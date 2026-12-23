"use client";

import React, { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Alert, Button, Form, Input } from 'antd';
import { useHttpClient } from '@shesha-io/reactjs';
import { URL_CLUBS_PAGE, URL_CLUB_DETAILS_PAGE } from '@/routes';

interface StaffAccount {
  firstName: string;
  lastName: string;
  emailAddress: string;
  mobileNumber?: string;
  password: string;
}

/** The club's owner gives a staff member a login. Opened from the club with ?clubId= */
export default function StaffLoginPage() {
  const http = useHttpClient();
  const clubId = useSearchParams().get('clubId');
  const [form] = Form.useForm<StaffAccount>();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string>();
  const [added, setAdded] = useState<string>();

  const save = async (values: StaffAccount) => {
    setSaving(true);
    setError(undefined);
    setAdded(undefined);
    try {
      await http.post(`/api/services/GigGuide/StaffAccount/Create?clubId=${clubId}`, {
        ...values,
        mobileNumber: values.mobileNumber || undefined,
      });
      setAdded(values.emailAddress);
      form.resetFields();
    } catch (problem: any) {
      const details = problem?.response?.data?.error;
      const messages = details?.validationErrors?.map((e: { message: string }) => e.message).join(' ');
      setError(messages || details?.message || 'The login could not be added. Check your connection, then try again.');
    } finally {
      setSaving(false);
    }
  };

  if (!clubId)
    return (
      <div style={{ padding: 40 }}>
        <p>Open this page from a club.</p>
        <Link href={URL_CLUBS_PAGE}>Go to clubs</Link>
      </div>
    );

  return (
    <div style={{ maxWidth: 560, padding: '36px 40px 64px' }}>
      <Link href={`${URL_CLUB_DETAILS_PAGE}?id=${clubId}`}>Back to club</Link>
      <h1>Add a staff login</h1>
      <p>They sign in with their email address and the password you choose here. They are asked to pick their own password the first time.</p>
      {added && <Alert type="success" showIcon title={`${added} can now sign in. Give them the password.`} style={{ marginBottom: 16 }} />}
      {error && <Alert type="error" showIcon title={error} style={{ marginBottom: 16 }} />}
      <Form form={form} layout="vertical" onFinish={save} requiredMark={false}>
        <Form.Item name="firstName" label="First name" rules={[{ required: true, message: 'Enter their first name.' }]}>
          <Input maxLength={50} />
        </Form.Item>
        <Form.Item name="lastName" label="Last name" rules={[{ required: true, message: 'Enter their last name.' }]}>
          <Input maxLength={50} />
        </Form.Item>
        <Form.Item name="emailAddress" label="Email address" rules={[{ required: true, type: 'email', message: 'Enter a valid email address.' }]}>
          <Input maxLength={100} autoComplete="off" />
        </Form.Item>
        <Form.Item name="mobileNumber" label="Mobile number (optional)">
          <Input maxLength={20} />
        </Form.Item>
        <Form.Item name="password" label="First password" rules={[{ required: true, min: 8, message: 'Use at least 8 characters.' }]}>
          <Input.Password maxLength={100} autoComplete="new-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={saving}>Add login</Button>
      </Form>
    </div>
  );
}
