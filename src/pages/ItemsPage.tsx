import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button, Card, Form, Input, List, Checkbox, Space, Popconfirm } from 'antd';
import { api } from '../lib/api';
import { supabase } from '../lib/supabase';

type Item = { id: number; title: string; done: boolean; createdAt: string };

export default function ItemsPage() {
  const qc = useQueryClient();

  const { data } = useQuery({
    queryKey: ['items'],
    queryFn: () => api<{ data: Item[] }>('/api/items').then(r => r.data)
  });

  const add = useMutation({
    mutationFn: (title: string) => api<{ data: Item }>('/api/items', {
      method: 'POST',
      body: JSON.stringify({ title })
    }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['items'] })
  });

  const toggle = useMutation({
    mutationFn: (item: Item) => api<{ data: Item }>(`/api/items/${item.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ done: !item.done })
    }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['items'] })
  });

  const remove = useMutation({
    mutationFn: (id: number) => api(`/api/items/${id}`, { method: 'DELETE' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['items'] })
  });

  const logout = () => supabase.auth.signOut();

  return (
    <Card style={{ maxWidth: 640, margin: '8vh auto' }} title="Мои задачи" extra={<Button onClick={logout}>Выйти</Button>}>
      <Form layout="inline" onFinish={(v) => v.title && add.mutate(v.title)}>
        <Form.Item name="title" style={{ flex: 1 }}>
          <Input placeholder="Новая задача..." />
        </Form.Item>
        <Button htmlType="submit" type="primary" loading={add.isPending}>Добавить</Button>
      </Form>

      <List
        style={{ marginTop: 16 }}
        bordered
        dataSource={data || []}
        renderItem={(item) => (
          <List.Item
            actions={[
              <Popconfirm title="Удалить?" onConfirm={() => remove.mutate(item.id)}>
                <Button danger size="small">Удалить</Button>
              </Popconfirm>
            ]}
          >
            <Space>
              <Checkbox checked={item.done} onChange={() => toggle.mutate(item)} />
              <span style={{ textDecoration: item.done ? 'line-through' : 'none' }}>{item.title}</span>
            </Space>
          </List.Item>
        )}
      />
    </Card>
  );
}
