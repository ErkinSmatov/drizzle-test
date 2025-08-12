import { useState } from 'react';
import { Button, Card, Form, Input, Typography, message } from 'antd';
import { supabase } from '../lib/supabase';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);

  const onFinish = async (vals: { email: string; password: string }) => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword(vals);
      if (error?.message === 'Invalid login credentials') {
        // если пользователя нет — зарегистрируем
        const { error: signUpErr } = await supabase.auth.signUp(vals);
        if (signUpErr) throw signUpErr;
        message.success('Аккаунт создан, вы вошли');
      } else if (error) {
        throw error;
      }
    } catch (e) {
        console.log(e);
    //   message.error(e.message ?? "");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card style={{ maxWidth: 360, margin: '12vh auto' }}>
      <Typography.Title level={3} style={{ textAlign: 'center' }}>Вход</Typography.Title>
      <Form layout="vertical" onFinish={onFinish}>
        <Form.Item name="email" label="Email" rules={[{ required: true, type: 'email' }]}>
          <Input />
        </Form.Item>
        <Form.Item name="password" label="Пароль" rules={[{ required: true, min: 6 }]}>
          <Input.Password />
        </Form.Item>
        <Button type="primary" htmlType="submit" block loading={loading}>
          Войти / Зарегистрироваться
        </Button>
      </Form>
    </Card>
  );
}
