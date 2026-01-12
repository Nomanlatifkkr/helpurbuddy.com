import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Modal,
  Card,
  Form,
  Input,
  Select,
  DatePicker,
  Tag,
  Space,
  Upload,
  message,
  Popconfirm,
  Badge,
  Descriptions,
  Tabs,
  Avatar,
  Tooltip,
  Input as AntdInput,
  Alert,
  Statistic,
  Row,
  Col,
  Progress
} from 'antd';
import {
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  UploadOutlined,
  MailOutlined,
  UserOutlined,
  FileExcelOutlined,
  FilterOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  SyncOutlined,
  CloseCircleOutlined,
  CameraOutlined,
  VideoCameraOutlined,
  FileTextOutlined
} from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import campaignDonationService from '../lib/api/campaignDonationAPI';
import type {
  CampaignDonation,
  Filters,
  UpdateStatusRequest,
  AssignBeneficiaryRequest,
  UpdateAssignmentRequest,
  EmailNotificationRequest,
  BulkUpdateRequest
} from '../types/campaignDonation';

const { RangePicker } = DatePicker;
const { TextArea } = Input;
const { Option } = Select;

interface DonationDetailsModalProps {
  donation: CampaignDonation | null;
  visible: boolean;
  onClose: () => void;
}

interface UpdateStatusModalProps {
  donation: CampaignDonation | null;
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface AssignBeneficiaryModalProps {
  donation: CampaignDonation | null;
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface UploadMediaModalProps {
  donation: CampaignDonation | null;
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface SendEmailModalProps {
  donation: CampaignDonation | null;
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface BulkUpdateModalProps {
  selectedIds: string[];
  visible: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

// Status colors mapping
const statusColors: Record<string, string> = {
  'Donation Placed': 'blue',
  'Payment Completed': 'green',
  'Campaign Processing': 'processing',
  'Media Uploaded': 'purple',
  'Transferred to Beneficiary': 'orange',
  'Donation Completed': 'success'
};

// Payment status colors
const paymentStatusColors: Record<string, string> = {
  'pending': 'gold',
  'paid': 'green',
  'failed': 'red',
  'refunded': 'default'
};

// Donation Details Modal Component
const DonationDetailsModal: React.FC<DonationDetailsModalProps> = ({ donation, visible, onClose }) => {
  if (!donation) return null;

  const items = [
    {
      key: '1',
      label: 'Donation Information',
      children: (
        <Descriptions column={2} bordered>
          <Descriptions.Item label="Tracking ID">{donation.trackingId}</Descriptions.Item>
          <Descriptions.Item label="Status">
            <Tag color={statusColors[donation.currentStatus] || 'default'}>
              {donation.currentStatus}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Payment Status">
            <Tag color={paymentStatusColors[donation.paymentStatus]}>
              {donation.paymentStatus.toUpperCase()}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label="Total Amount">
            ₹{donation.totalAmount.toLocaleString()}
          </Descriptions.Item>
          <Descriptions.Item label="Base Amount">
            ₹{donation.baseAmount.toLocaleString()}
          </Descriptions.Item>
          <Descriptions.Item label="Quantity">{donation.count}</Descriptions.Item>
          <Descriptions.Item label="Created Date">
            {dayjs(donation.createdAt).format('DD/MM/YYYY hh:mm A')}
          </Descriptions.Item>
          <Descriptions.Item label="Anonymous">
            {donation.isAnonymous ? 'Yes' : 'No'}
          </Descriptions.Item>
        </Descriptions>
      )
    },
    {
      key: '2',
      label: 'Donor Information',
      children: (
        <Descriptions column={2} bordered>
          <Descriptions.Item label="Name">{donation.userName}</Descriptions.Item>
          <Descriptions.Item label="Email">{donation.userEmail}</Descriptions.Item>
          {donation.userPhone && (
            <Descriptions.Item label="Phone">{donation.userPhone}</Descriptions.Item>
          )}
          <Descriptions.Item label="Parcel Name">{donation.parcelName}</Descriptions.Item>
          {donation.instagramHandle && (
            <Descriptions.Item label="Instagram">{donation.instagramHandle}</Descriptions.Item>
          )}
          {donation.customMessage && (
            <Descriptions.Item label="Message" span={2}>
              {donation.customMessage}
            </Descriptions.Item>
          )}
        </Descriptions>
      )
    },
    {
      key: '3',
      label: 'Campaign & Packages',
      children: (
        <div>
          <Card size="small" title="Campaign" style={{ marginBottom: 16 }}>
            <p><strong>Title:</strong> {donation.campaignTitle}</p>
            <p><strong>Slug:</strong> {donation.campaignSlug}</p>
          </Card>
          
          {donation.selectedPackages.length > 0 && (
            <Card size="small" title="Selected Packages" style={{ marginBottom: 16 }}>
              {donation.selectedPackages.map((pkg, index) => (
                <Card.Grid key={index} style={{ width: '100%' }}>
                  <p><strong>Package:</strong> {pkg.packageName}</p>
                  <p><strong>Price:</strong> ₹{pkg.packagePrice}</p>
                  <p><strong>Media Type:</strong> {pkg.mediaType}</p>
                  <p><strong>User Upload:</strong> 
                    {pkg.requiresUpload ? (
                      pkg.userMediaUploaded ? (
                        <Tag color="green" style={{ marginLeft: 8 }}>Uploaded</Tag>
                      ) : (
                        <Tag color="orange" style={{ marginLeft: 8 }}>Pending</Tag>
                      )
                    ) : (
                      <Tag color="default" style={{ marginLeft: 8 }}>Not Required</Tag>
                    )}
                  </p>
                </Card.Grid>
              ))}
            </Card>
          )}

          {donation.selectedAddons.length > 0 && (
            <Card size="small" title="Selected Addons">
              {donation.selectedAddons.map((addon, index) => (
                <Card.Grid key={index} style={{ width: '100%' }}>
                  <p><strong>Addon:</strong> {addon.name}</p>
                  <p><strong>Price:</strong> ₹{addon.price}</p>
                </Card.Grid>
              ))}
            </Card>
          )}
        </div>
      )
    },
    {
      key: '4',
      label: 'Media Requirements',
      children: (
        <Descriptions column={2} bordered>
          <Descriptions.Item label="Requires Image">
            {donation.mediaRequirements.requiresImage ? (
              <CheckCircleOutlined style={{ color: 'green' }} />
            ) : (
              <CloseCircleOutlined style={{ color: 'red' }} />
            )}
          </Descriptions.Item>
          <Descriptions.Item label="Requires Video">
            {donation.mediaRequirements.requiresVideo ? (
              <CheckCircleOutlined style={{ color: 'green' }} />
            ) : (
              <CloseCircleOutlined style={{ color: 'red' }} />
            )}
          </Descriptions.Item>
          <Descriptions.Item label="Requires Certificate">
            {donation.mediaRequirements.requiresCertificate ? (
              <CheckCircleOutlined style={{ color: 'green' }} />
            ) : (
              <CloseCircleOutlined style={{ color: 'red' }} />
            )}
          </Descriptions.Item>
          <Descriptions.Item label="User Upload Required">
            {donation.mediaRequirements.userUploadRequired ? (
              <Tag color="orange">Yes</Tag>
            ) : (
              <Tag color="default">No</Tag>
            )}
          </Descriptions.Item>
        </Descriptions>
      )
    },
    {
      key: '5',
      label: 'Uploaded Media',
      children: (
        <div>
          {donation.uploadedMedia.length === 0 ? (
            <Alert message="No media uploaded yet" type="info" />
          ) : (
            <Row gutter={[16, 16]}>
              {donation.uploadedMedia.map((media, index) => (
                <Col span={8} key={index}>
                  <Card
                    size="small"
                    cover={
                      media.type === 'video' ? (
                        <video
                          src={media.url}
                          style={{ width: '100%', height: 120, objectFit: 'cover' }}
                          controls
                        />
                      ) : (
                        <img
                          alt={media.caption}
                          src={media.url}
                          style={{ width: '100%', height: 120, objectFit: 'cover' }}
                        />
                      )
                    }
                  >
                    <Card.Meta
                      title={
                        <Space>
                          {media.type === 'image' && <CameraOutlined />}
                          {media.type === 'video' && <VideoCameraOutlined />}
                          {media.type === 'certificate' && <FileTextOutlined />}
                          {media.type.charAt(0).toUpperCase() + media.type.slice(1)}
                          {media.uploadedByUser && <Tag color="blue">User Upload</Tag>}
                        </Space>
                      }
                      description={media.caption}
                    />
                  </Card>
                </Col>
              ))}
            </Row>
          )}
        </div>
      )
    },
    {
      key: '6',
      label: 'Tracking History',
      children: (
        <div>
          {donation.trackingHistory.map((history, index) => (
            <Card key={index} size="small" style={{ marginBottom: 8 }}>
              <Space direction="vertical" style={{ width: '100%' }}>
                <Space>
                  <Badge count={history.step} />
                  <Tag color={statusColors[history.status] || 'default'}>
                    {history.status}
                  </Tag>
                  <span style={{ color: '#888', fontSize: 12 }}>
                    {dayjs(history.date).format('DD/MM/YYYY hh:mm A')}
                  </span>
                </Space>
                <p>{history.description}</p>
                <small>Updated by: {history.updatedBy}</small>
              </Space>
            </Card>
          ))}
        </div>
      )
    },
    {
      key: '7',
      label: 'Beneficiary',
      children: donation.beneficiary ? (
        <Descriptions column={2} bordered>
          <Descriptions.Item label="Name">{donation.beneficiary.name}</Descriptions.Item>
          <Descriptions.Item label="Location">{donation.beneficiary.location}</Descriptions.Item>
          {donation.beneficiary.contact && (
            <Descriptions.Item label="Contact">{donation.beneficiary.contact}</Descriptions.Item>
          )}
          {donation.beneficiary.details && (
            <Descriptions.Item label="Details" span={2}>
              {donation.beneficiary.details}
            </Descriptions.Item>
          )}
          <Descriptions.Item label="Assigned Date">
            {dayjs(donation.beneficiary.assignedDate).format('DD/MM/YYYY')}
          </Descriptions.Item>
        </Descriptions>
      ) : (
        <Alert message="No beneficiary assigned yet" type="info" />
      )
    }
  ];

  return (
    <Modal
      title={`Donation Details - ${donation.trackingId}`}
      open={visible}
      onCancel={onClose}
      width={800}
      footer={null}
    >
      <Tabs items={items} />
    </Modal>
  );
};

// Update Status Modal Component
const UpdateStatusModal: React.FC<UpdateStatusModalProps> = ({
  donation,
  visible,
  onClose,
  onSuccess
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const statusOptions = [
    'Donation Placed',
    'Payment Completed',
    'Campaign Processing',
    'Media Uploaded',
    'Transferred to Beneficiary',
    'Donation Completed'
  ];

  const handleSubmit = async (values: any) => {
    if (!donation) return;
    
    setLoading(true);
    try {
      const updateData: UpdateStatusRequest = {
        status: values.status,
        description: values.description,
        notes: values.notes
      };
      
      await campaignDonationService.updateStatus(donation._id, updateData);
      message.success('Status updated successfully');
      onSuccess();
      onClose();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Failed to update status');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Update Donation Status"
      open={visible}
      onCancel={onClose}
      onOk={() => form.submit()}
      confirmLoading={loading}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        initialValues={{
          status: donation?.currentStatus
        }}
      >
        <Form.Item
          name="status"
          label="New Status"
          rules={[{ required: true, message: 'Please select status' }]}
        >
          <Select placeholder="Select status">
            {statusOptions.map(status => (
              <Option key={status} value={status}>
                <Tag color={statusColors[status]}>{status}</Tag>
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          name="description"
          label="Description"
          rules={[{ required: true, message: 'Please enter description' }]}
        >
          <TextArea
            placeholder="Enter status change description"
            rows={3}
          />
        </Form.Item>

        <Form.Item
          name="notes"
          label="Admin Notes (Optional)"
        >
          <TextArea
            placeholder="Enter any additional notes"
            rows={2}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

// Assign Beneficiary Modal Component
const AssignBeneficiaryModal: React.FC<AssignBeneficiaryModalProps> = ({
  donation,
  visible,
  onClose,
  onSuccess
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: any) => {
    if (!donation) return;
    
    setLoading(true);
    try {
      const beneficiaryData: AssignBeneficiaryRequest = {
        name: values.name,
        location: values.location,
        contact: values.contact,
        details: values.details
      };
      
      await campaignDonationService.assignBeneficiary(donation._id, beneficiaryData);
      message.success('Beneficiary assigned successfully');
      onSuccess();
      onClose();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Failed to assign beneficiary');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Assign Beneficiary"
      open={visible}
      onCancel={onClose}
      onOk={() => form.submit()}
      confirmLoading={loading}
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
      >
        <Form.Item
          name="name"
          label="Beneficiary Name"
          rules={[{ required: true, message: 'Please enter name' }]}
        >
          <Input placeholder="Enter beneficiary name" />
        </Form.Item>

        <Form.Item
          name="location"
          label="Location"
          rules={[{ required: true, message: 'Please enter location' }]}
        >
          <Input placeholder="Enter location" />
        </Form.Item>

        <Form.Item
          name="contact"
          label="Contact Information (Optional)"
        >
          <Input placeholder="Phone number or email" />
        </Form.Item>

        <Form.Item
          name="details"
          label="Additional Details (Optional)"
        >
          <TextArea
            placeholder="Enter any additional details"
            rows={3}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

// Upload Media Modal Component - FIXED VERSION
const UploadMediaModal: React.FC<UploadMediaModalProps> = ({
  donation,
  visible,
  onClose,
  onSuccess
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [fileList, setFileList] = useState<any[]>([]);

  const handleUpload = async () => {
    if (!donation) return;
    
    try {
      const values = await form.validateFields();
      
      if (fileList.length === 0) {
        message.error('Please select a file to upload');
        return;
      }
      
      setLoading(true);
      
      const formData = new FormData();
      
      // FIX: Use 'media' as the field name to match backend middleware
      const file = fileList[0].originFileObj;
      formData.append('media', file); // Changed from 'file' to 'media'
      
      // Append other fields
      formData.append('mediaType', values.mediaType);
      if (values.caption) {
        formData.append('caption', values.caption);
      }
      
      console.log('Uploading media:', {
        donationId: donation._id,
        mediaType: values.mediaType,
        file: file.name,
        size: file.size
      });
      
      await campaignDonationService.uploadAdminMedia(donation._id, formData);
      message.success('Media uploaded successfully');
      onSuccess();
      onClose();
      
      // Reset form and file list
      form.resetFields();
      setFileList([]);
    } catch (error: any) {
      console.error('Upload error:', error);
      if (error.response) {
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
        message.error(error.response.data?.message || 'Failed to upload media');
      } else {
        message.error('Network error. Please check your connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = ({ fileList }: any) => {
    // Update file list
    setFileList(fileList);
  };

  const beforeUpload = (file: File) => {
    // Validate file type
    const isImage = file.type.startsWith('image/');
    const isVideo = file.type.startsWith('video/');
    const isPDF = file.type === 'application/pdf';
    
    if (!isImage && !isVideo && !isPDF) {
      message.error('You can only upload image, video, or PDF files!');
      return Upload.LIST_IGNORE;
    }
    
    // Validate file size (100MB limit)
    const isLt100M = file.size / 1024 / 1024 < 100;
    if (!isLt100M) {
      message.error('File must be smaller than 100MB!');
      return Upload.LIST_IGNORE;
    }
    
    return false; // Return false to handle upload manually
  };

  return (
    <Modal
      title="Upload Media"
      open={visible}
      onCancel={() => {
        onClose();
        form.resetFields();
        setFileList([]);
      }}
      onOk={handleUpload}
      confirmLoading={loading}
      okText="Upload"
    >
      <Form form={form} layout="vertical">
        <Form.Item
          name="mediaType"
          label="Media Type"
          rules={[{ required: true, message: 'Please select media type' }]}
        >
          <Select placeholder="Select media type">
            <Option value="image">Image</Option>
            <Option value="video">Video</Option>
            <Option value="certificate">Certificate/PDF</Option>
          </Select>
        </Form.Item>

        <Form.Item
          label="File"
          required
          help="Supported formats: Images (JPEG, PNG, GIF, WebP), Videos (MP4, WebM, OGG), PDFs (Max: 100MB)"
        >
          <Upload
            beforeUpload={beforeUpload}
            onChange={handleFileChange}
            fileList={fileList}
            maxCount={1}
            accept=".jpg,.jpeg,.png,.gif,.webp,.mp4,.webm,.ogg,.pdf"
          >
            <Button icon={<UploadOutlined />}>
              Click to Upload (Max: 100MB)
            </Button>
          </Upload>
        </Form.Item>

        <Form.Item
          name="caption"
          label="Caption (Optional)"
        >
          <Input placeholder="Enter caption for media" />
        </Form.Item>
      </Form>
    </Modal>
  );
};

// Send Email Modal Component
const SendEmailModal: React.FC<SendEmailModalProps> = ({
  donation,
  visible,
  onClose,
  onSuccess
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values: any) => {
    if (!donation) return;
    
    setLoading(true);
    try {
      const emailData: EmailNotificationRequest = {
        subject: values.subject,
        message: values.message,
        type: values.type || 'status_update'
      };
      
      await campaignDonationService.sendEmail(donation._id, emailData);
      message.success('Email sent successfully');
      onSuccess();
      onClose();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Failed to send email');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Send Email Notification"
      open={visible}
      onCancel={onClose}
      onOk={() => form.submit()}
      confirmLoading={loading}
    >
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item
          name="type"
          label="Email Type"
          initialValue="status_update"
        >
          <Select>
            <Option value="status_update">Status Update</Option>
            <Option value="media_upload">Media Upload</Option>
            <Option value="beneficiary_assigned">Beneficiary Assigned</Option>
            <Option value="custom">Custom Message</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name="subject"
          label="Subject"
          rules={[{ required: true, message: 'Please enter subject' }]}
        >
          <Input placeholder="Enter email subject" />
        </Form.Item>

        <Form.Item
          name="message"
          label="Message"
          rules={[{ required: true, message: 'Please enter message' }]}
        >
          <TextArea
            rows={4}
            placeholder="Enter email message"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

// Bulk Update Modal Component
const BulkUpdateModal: React.FC<BulkUpdateModalProps> = ({
  selectedIds,
  visible,
  onClose,
  onSuccess
}) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const statusOptions = [
    'Donation Placed',
    'Payment Completed',
    'Campaign Processing',
    'Media Uploaded',
    'Transferred to Beneficiary',
    'Donation Completed'
  ];

  const handleSubmit = async (values: any) => {
    setLoading(true);
    try {
      const bulkData: BulkUpdateRequest = {
        ids: selectedIds,
        status: values.status
      };
      
      await campaignDonationService.bulkUpdateStatus(bulkData);
      message.success(`Updated ${selectedIds.length} donation(s) successfully`);
      onSuccess();
      onClose();
    } catch (error: any) {
      message.error(error.response?.data?.message || 'Failed to update donations');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Bulk Update Status"
      open={visible}
      onCancel={onClose}
      onOk={() => form.submit()}
      confirmLoading={loading}
    >
      <Alert
        message={`Updating ${selectedIds.length} selected donation(s)`}
        type="info"
        style={{ marginBottom: 16 }}
      />
      
      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item
          name="status"
          label="New Status"
          rules={[{ required: true, message: 'Please select status' }]}
        >
          <Select placeholder="Select status">
            {statusOptions.map(status => (
              <Option key={status} value={status}>
                <Tag color={statusColors[status]}>{status}</Tag>
              </Option>
            ))}
          </Select>
        </Form.Item>
      </Form>
    </Modal>
  );
};

// Main Component
const CampaignDonationsPage: React.FC = () => {
  const [donations, setDonations] = useState<CampaignDonation[]>([]);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState<Filters>({
    page: 1,
    limit: 10,
  });
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [stats, setStats] = useState<any>(null);
  
  // Modal states
  const [selectedDonation, setSelectedDonation] = useState<CampaignDonation | null>(null);
  const [detailsModalVisible, setDetailsModalVisible] = useState(false);
  const [statusModalVisible, setStatusModalVisible] = useState(false);
  const [beneficiaryModalVisible, setBeneficiaryModalVisible] = useState(false);
  const [uploadModalVisible, setUploadModalVisible] = useState(false);
  const [emailModalVisible, setEmailModalVisible] = useState(false);
  const [bulkModalVisible, setBulkModalVisible] = useState(false);
  
  // Selection
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [selectedRows, setSelectedRows] = useState<CampaignDonation[]>([]);

  // Fetch donations
  const fetchDonations = async () => {
    setLoading(true);
    try {
      const response = await campaignDonationService.getAllDonations(filters);
      console.log(response);
      setDonations(response.donations);
      setPagination({
        current: response.pagination.page,
        pageSize: response.pagination.limit,
        total: response.pagination.total,
      });
      setStats(response.stats);
    } catch (error) {
      message.error('Failed to fetch donations');
    } finally {
      setLoading(false);
    }
  };

  // Fetch stats
  const fetchStats = async () => {
    try {
      const response = await campaignDonationService.getDashboardStats();
      console.log(response);
      // We'll use the stats from getAllDonations instead
    } catch (error) {
      console.error('Failed to fetch stats');
    }
  };

  useEffect(() => {
    fetchDonations();
    fetchStats();
  }, [filters]);

  const handleTableChange = (newPagination: any) => {
    setFilters(prev => ({
      ...prev,
      page: newPagination.current,
      limit: newPagination.pageSize,
    }));
  };

  const handleFilterChange = (field: keyof Filters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [field]: value,
      page: 1, // Reset to first page on filter change
    }));
  };

  const handleExport = async () => {
    try {
      const blob = await campaignDonationService.exportDonations(filters);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `donations-${Date.now()}.csv`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      message.success('Export started');
    } catch (error) {
      message.error('Failed to export donations');
    }
  };

  const handleDeleteMedia = async (donationId: string, mediaId: string) => {
    try {
      await campaignDonationService.deleteMedia(donationId, mediaId);
      message.success('Media deleted successfully');
      fetchDonations(); // Refresh data
    } catch (error) {
      message.error('Failed to delete media');
    }
  };

  const handleBulkUpdate = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('Please select donations to update');
      return;
    }
    setBulkModalVisible(true);
  };

  const columns: ColumnsType<CampaignDonation> = [
    {
      title: 'Tracking ID',
      dataIndex: 'trackingId',
      key: 'trackingId',
      width: 150,
      sorter: true,
    },
    {
      title: 'Donor',
      dataIndex: 'userName',
      key: 'userName',
      width: 150,
      render: (text, record) => (
        <div>
          <div>{record.isAnonymous ? 'Anonymous' : text}</div>
          <small style={{ color: '#666' }}>{record.userEmail}</small>
        </div>
      ),
    },
    {
      title: 'Campaign',
      dataIndex: 'campaignTitle',
      key: 'campaignTitle',
      width: 200,
    },
    {
      title: 'Amount',
      dataIndex: 'totalAmount',
      key: 'totalAmount',
      width: 120,
      render: (amount) => (
        <div style={{ fontWeight: 'bold', color: '#1890ff' }}>
          ₹{amount.toLocaleString()}
        </div>
      ),
      sorter: true,
    },
    {
      title: 'Status',
      dataIndex: 'currentStatus',
      key: 'currentStatus',
      width: 180,
      render: (status) => (
        <Tag color={statusColors[status] || 'default'}>
          {status}
        </Tag>
      ),
      filters: [
        { text: 'Donation Placed', value: 'Donation Placed' },
        { text: 'Payment Completed', value: 'Payment Completed' },
        { text: 'Campaign Processing', value: 'Campaign Processing' },
        { text: 'Media Uploaded', value: 'Media Uploaded' },
        { text: 'Transferred to Beneficiary', value: 'Transferred to Beneficiary' },
        { text: 'Donation Completed', value: 'Donation Completed' },
      ],
    },
    {
      title: 'Payment',
      dataIndex: 'paymentStatus',
      key: 'paymentStatus',
      width: 100,
      render: (status) => (
        <Tag color={paymentStatusColors[status]}>
          {status.toUpperCase()}
        </Tag>
      ),
      filters: [
        { text: 'PENDING', value: 'pending' },
        { text: 'PAID', value: 'paid' },
        { text: 'FAILED', value: 'failed' },
        { text: 'REFUNDED', value: 'refunded' },
      ],
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 150,
      render: (date) => dayjs(date).format('DD/MM/YYYY'),
      sorter: true,
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 200,
      fixed: 'right',
      render: (_, record) => (
        <Space size="small">
          <Tooltip title="View Details">
            <Button
              type="text"
              size="small"
              icon={<EyeOutlined />}
              onClick={() => {
                setSelectedDonation(record);
                setDetailsModalVisible(true);
              }}
            />
          </Tooltip>
          
          <Tooltip title="Update Status">
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={() => {
                setSelectedDonation(record);
                setStatusModalVisible(true);
              }}
            />
          </Tooltip>
          
          <Tooltip title="Assign Beneficiary">
            <Button
              type="text"
              size="small"
              icon={<UserOutlined />}
              onClick={() => {
                setSelectedDonation(record);
                setBeneficiaryModalVisible(true);
              }}
            />
          </Tooltip>
          
          <Tooltip title="Upload Media">
            <Button
              type="text"
              size="small"
              icon={<UploadOutlined />}
              onClick={() => {
                setSelectedDonation(record);
                setUploadModalVisible(true);
              }}
            />
          </Tooltip>
          
          <Tooltip title="Send Email">
            <Button
              type="text"
              size="small"
              icon={<MailOutlined />}
              onClick={() => {
                setSelectedDonation(record);
                setEmailModalVisible(true);
              }}
            />
          </Tooltip>
          
          {record.uploadedMedia.length > 0 && (
            <Tooltip title="Manage Media">
              <Button
                type="text"
                size="small"
                danger
                icon={<DeleteOutlined />}
                onClick={() => {
                  Modal.confirm({
                    title: 'Delete Media',
                    content: 'This will open media management. Are you sure?',
                    onOk: () => {
                      // Here you can open a media management modal
                      message.info('Media management feature to be implemented');
                    },
                  });
                }}
              />
            </Tooltip>
          )}
        </Space>
      ),
    },
  ];

  const rowSelection = {
    selectedRowKeys,
    onChange: (keys: React.Key[], selectedRows: CampaignDonation[]) => {
      setSelectedRowKeys(keys);
      setSelectedRows(selectedRows);
    },
  };

  return (
    <div style={{ padding: 24 }}>
      <Card title="Campaign Donations Management" style={{ marginBottom: 16 }}>
        {/* Stats Row */}
        {stats && (
          <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
            <Col span={6}>
              <Card size="small">
                <Statistic
                  title="Total Donations"
                  value={stats.totalDonations}
                  prefix={<CheckCircleOutlined />}
                  valueStyle={{ color: '#3f8600' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small">
                <Statistic
                  title="Total Amount"
                  value={stats.totalAmount}
                  prefix="₹"
                  valueStyle={{ color: '#1890ff' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small">
                <Statistic
                  title="Pending"
                  value={stats.pendingDonations}
                  prefix={<ClockCircleOutlined />}
                  valueStyle={{ color: '#faad14' }}
                />
              </Card>
            </Col>
            <Col span={6}>
              <Card size="small">
                <Statistic
                  title="Awaiting Upload"
                  value={stats.awaitingUserUpload}
                  prefix={<UploadOutlined />}
                  valueStyle={{ color: '#722ed1' }}
                />
              </Card>
            </Col>
          </Row>
        )}

        {/* Filter Bar */}
        <Card size="small" style={{ marginBottom: 16 }}>
          <Space wrap>
            <Input
              placeholder="Search by tracking ID, name, email..."
              style={{ width: 300 }}
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              allowClear
            />
            
            <Select
              placeholder="Status"
              style={{ width: 180 }}
              allowClear
              value={filters.status}
              onChange={(value) => handleFilterChange('status', value)}
            >
              {Object.keys(statusColors).map(status => (
                <Option key={status} value={status}>{status}</Option>
              ))}
            </Select>
            
            <Select
              placeholder="Payment Status"
              style={{ width: 150 }}
              allowClear
              value={filters.paymentStatus}
              onChange={(value) => handleFilterChange('paymentStatus', value)}
            >
              <Option value="pending">Pending</Option>
              <Option value="paid">Paid</Option>
              <Option value="failed">Failed</Option>
              <Option value="refunded">Refunded</Option>
            </Select>
            
            <Select
              placeholder="Media Required"
              style={{ width: 150 }}
              allowClear
              value={filters.mediaRequired}
              onChange={(value) => handleFilterChange('mediaRequired', value)}
            >
              <Option value="image">Requires Image</Option>
              <Option value="video">Requires Video</Option>
              <Option value="certificate">Requires Certificate</Option>
              <Option value="user-upload">User Upload</Option>
            </Select>
            
            <RangePicker
              placeholder={['Start Date', 'End Date']}
              onChange={(dates) => {
                if (dates) {
                  handleFilterChange('startDate', dates[0]?.format('YYYY-MM-DD'));
                  handleFilterChange('endDate', dates[1]?.format('YYYY-MM-DD'));
                } else {
                  handleFilterChange('startDate', undefined);
                  handleFilterChange('endDate', undefined);
                }
              }}
            />
            
            <Button
              icon={<FilterOutlined />}
              onClick={fetchDonations}
            >
              Apply Filters
            </Button>
            
            <Button
              icon={<ReloadOutlined />}
              onClick={() => {
                setFilters({
                  page: 1,
                  limit: 10,
                });
                setSelectedRowKeys([]);
              }}
            >
              Reset
            </Button>
          </Space>
        </Card>

        {/* Action Bar */}
        <div style={{ marginBottom: 16 }}>
          <Space>
            {selectedRowKeys.length > 0 && (
              <>
                <span style={{ marginRight: 8 }}>
                  Selected {selectedRowKeys.length} items
                </span>
                <Button
                  type="primary"
                  onClick={handleBulkUpdate}
                >
                  Bulk Update Status
                </Button>
              </>
            )}
            
            <Button
              icon={<FileExcelOutlined />}
              onClick={handleExport}
            >
              Export to CSV
            </Button>
          </Space>
        </div>

        {/* Table */}
        <Table
          columns={columns}
          dataSource={donations}
          rowKey="_id"
          loading={loading}
          pagination={pagination}
          onChange={handleTableChange}
          rowSelection={rowSelection}
          scroll={{ x: 1300 }}
          size="middle"
        />
      </Card>

      {/* Modals */}
      <DonationDetailsModal
        donation={selectedDonation}
        visible={detailsModalVisible}
        onClose={() => setDetailsModalVisible(false)}
      />
      
      <UpdateStatusModal
        donation={selectedDonation}
        visible={statusModalVisible}
        onClose={() => setStatusModalVisible(false)}
        onSuccess={fetchDonations}
      />
      
      <AssignBeneficiaryModal
        donation={selectedDonation}
        visible={beneficiaryModalVisible}
        onClose={() => setBeneficiaryModalVisible(false)}
        onSuccess={fetchDonations}
      />
      
      <UploadMediaModal
        donation={selectedDonation}
        visible={uploadModalVisible}
        onClose={() => setUploadModalVisible(false)}
        onSuccess={fetchDonations}
      />
      
      <SendEmailModal
        donation={selectedDonation}
        visible={emailModalVisible}
        onClose={() => setEmailModalVisible(false)}
        onSuccess={fetchDonations}
      />
      
      <BulkUpdateModal
        selectedIds={selectedRowKeys as string[]}
        visible={bulkModalVisible}
        onClose={() => setBulkModalVisible(false)}
        onSuccess={() => {
          fetchDonations();
          setSelectedRowKeys([]);
          setSelectedRows([]);
        }}
      />
    </div>
  );
};

export default CampaignDonationsPage;