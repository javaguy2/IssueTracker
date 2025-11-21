import React, { useEffect, useMemo, useState } from 'react';
import { Button, Flex, Form, Input, Layout, Select, Space, Table, Tag, Typography, message, Popconfirm } from 'antd';
import axios from 'axios';

const { Header, Content } = Layout;
const { Title, Paragraph, Text } = Typography;

const statusColors = {
  NEW: 'blue',
  CONFIRMED: 'purple',
  IN_PROGRESS: 'gold',
  RESOLVED: 'green',
  CLOSED: 'default',
};

function IssueForm({ onSubmit, statuses }) {
  const [form] = Form.useForm();

  const handleFinish = async (values) => {
    await onSubmit(values);
    form.resetFields();
  };

  return (
    <div className="issue-form">
      <Title level={4}>새 이슈 등록</Title>
      <Form form={form} layout="vertical" onFinish={handleFinish} requiredMark={false}>
        <Form.Item label="제목" name="title" rules={[{ required: true, message: '제목을 입력하세요' }]}> 
          <Input placeholder="예: 로그인 실패 버그" />
        </Form.Item>
        <Form.Item label="설명" name="description" rules={[{ required: true, message: '설명을 입력하세요' }]}> 
          <Input.TextArea rows={3} placeholder="재현 단계와 기대 결과를 적어주세요" />
        </Form.Item>
        <Form.Item label="보고자" name="reporter" rules={[{ required: true, message: '보고자를 입력하세요' }]}> 
          <Input placeholder="your.name" />
        </Form.Item>
        <Form.Item label="담당자" name="assignee"> 
          <Input placeholder="지정하지 않으려면 비워두세요" />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit">등록</Button>
        </Form.Item>
      </Form>
    </div>
  );
}

function IssueTable({ issues, statuses, onUpdate, onDelete }) {
  const [editingKey, setEditingKey] = useState(null);
  const [form] = Form.useForm();

  const columns = useMemo(() => [
    {
      title: 'ID',
      dataIndex: 'id',
      width: 70,
    },
    {
      title: '제목',
      dataIndex: 'title',
      width: 220,
      render: (text, record) => editingKey === record.id ? (
        <Form.Item name="title" style={{ margin: 0 }} rules={[{ required: true }]}> 
          <Input />
        </Form.Item>
      ) : text,
    },
    {
      title: '상태',
      dataIndex: 'status',
      width: 140,
      render: (value, record) => editingKey === record.id ? (
        <Form.Item name="status" style={{ margin: 0 }} rules={[{ required: true }]}> 
          <Select options={statuses.map(status => ({ value: status, label: status }))} />
        </Form.Item>
      ) : <Tag color={statusColors[value] || 'default'}>{value}</Tag>,
    },
    {
      title: '담당자',
      dataIndex: 'assignee',
      width: 150,
      render: (value, record) => editingKey === record.id ? (
        <Form.Item name="assignee" style={{ margin: 0 }}> 
          <Input placeholder="담당자" />
        </Form.Item>
      ) : value || <Text type="secondary">미지정</Text>,
    },
    {
      title: '보고자',
      dataIndex: 'reporter',
      width: 140,
    },
    {
      title: '액션',
      dataIndex: 'action',
      render: (_, record) => editingKey === record.id ? (
        <Space>
          <Button size="small" type="primary" onClick={() => save(record.id)}>저장</Button>
          <Button size="small" onClick={cancel}>취소</Button>
        </Space>
      ) : (
        <Space>
          <Button size="small" onClick={() => edit(record)}>수정</Button>
          <Popconfirm title="이슈를 삭제할까요?" onConfirm={() => onDelete(record.id)}>
            <Button size="small" danger>삭제</Button>
          </Popconfirm>
        </Space>
      ),
    }
  ], [editingKey, statuses]);

  const edit = (record) => {
    setEditingKey(record.id);
    form.setFieldsValue({
      title: record.title,
      status: record.status,
      assignee: record.assignee,
      description: record.description,
    });
  };

  const cancel = () => setEditingKey(null);

  const save = async (id) => {
    try {
      const values = await form.validateFields();
      await onUpdate(id, values);
      setEditingKey(null);
    } catch (error) {
      // validation errors are handled by antd
    }
  };

  return (
    <Form form={form} component={false}>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={issues}
        pagination={{ pageSize: 8 }}
        expandable={{
          expandedRowRender: (record) => <Paragraph>{record.description}</Paragraph>,
          rowExpandable: () => true,
        }}
      />
    </Form>
  );
}

function App() {
  const [issues, setIssues] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStatuses();
    fetchIssues();
  }, []);

  const fetchStatuses = async () => {
    try {
      const response = await axios.get('/api/issues/statuses');
      setStatuses(response.data);
    } catch (error) {
      message.error('상태 목록을 불러오지 못했습니다.');
    }
  };

  const fetchIssues = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/issues');
      setIssues(response.data);
    } catch (error) {
      message.error('이슈 목록을 불러오지 못했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (data) => {
    const response = await axios.post('/api/issues', data);
    setIssues((prev) => [...prev, response.data]);
    message.success('이슈가 등록되었습니다.');
  };

  const handleUpdate = async (id, data) => {
    const response = await axios.put(`/api/issues/${id}`, {
      ...data,
      description: data.description || issues.find(issue => issue.id === id)?.description || '',
    });
    setIssues((prev) => prev.map((issue) => issue.id === id ? response.data : issue));
    message.success('이슈가 업데이트되었습니다.');
  };

  const handleDelete = async (id) => {
    await axios.delete(`/api/issues/${id}`);
    setIssues((prev) => prev.filter((issue) => issue.id !== id));
    message.success('이슈가 삭제되었습니다.');
  };

  return (
    <Layout>
      <Header style={{ background: '#001529' }}>
        <div className="site-wrapper header">
          <Title style={{ color: '#fff', margin: 0 }} level={3}>IssueTracker</Title>
          <Text style={{ color: '#c2d6f2' }}>Ant Design + Spring Boot</Text>
        </div>
      </Header>
      <Content className="site-wrapper">
        <Flex vertical gap="small">
          <IssueForm onSubmit={handleCreate} statuses={statuses} />
          <div className="table-card">
            <Flex justify="space-between" align="center" style={{ marginBottom: 12 }}>
              <Title level={4} style={{ margin: 0 }}>이슈 목록</Title>
              <Button onClick={fetchIssues} loading={loading}>새로고침</Button>
            </Flex>
            <IssueTable issues={issues} statuses={statuses} onUpdate={handleUpdate} onDelete={handleDelete} />
          </div>
        </Flex>
      </Content>
    </Layout>
  );
}

export default App;
