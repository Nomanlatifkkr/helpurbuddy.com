// components/notifications/SendNotificationDialog.tsx
import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  Grid,
  Chip,
  Autocomplete,
  Switch,
  FormControlLabel,
  Divider,
  Stepper,
  Step,
  StepLabel,
  IconButton,
} from '@mui/material';
import {
  Close,
  Info,
  Send,
  Schedule,
  Email,
  Sms,
  NotificationImportant,
  Forum,
} from '@mui/icons-material';

interface SendNotificationDialogProps {
  open: boolean;
  onClose: () => void;
  onSend: (data: any) => void;
}

const SendNotificationDialog: React.FC<SendNotificationDialogProps> = ({
  open,
  onClose,
  onSend,
}) => {
  const [activeStep, setActiveStep] = useState(0);
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<'email' | 'sms' | 'push' | 'in-app'>('email');
  const [category, setCategory] = useState('donation');
  const [recipientType, setRecipientType] = useState<'all' | 'admin' | 'donor' | 'specific'>('admin');
  const [recipients, setRecipients] = useState<string[]>([]);
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'critical'>('medium');
  const [schedule, setSchedule] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('');
  const [template, setTemplate] = useState('');

  const steps = ['Content', 'Recipients', 'Schedule'];

  const recipientOptions = [
    { label: 'All Users', value: 'all' },
    { label: 'Administrators Only', value: 'admin' },
    { label: 'Donors Only', value: 'donor' },
    { label: 'Specific Users', value: 'specific' },
  ];

  const categoryOptions = [
    { value: 'donation', label: 'Donation' },
    { value: 'donor', label: 'Donor' },
    { value: 'campaign', label: 'Campaign' },
    { value: 'payment', label: 'Payment' },
    { value: 'system', label: 'System' },
  ];

  const priorityOptions = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'critical', label: 'Critical' },
  ];

  const templateOptions = [
    { value: 'donation-receipt', label: 'Donation Receipt Template' },
    { value: 'welcome-email', label: 'Welcome Email Template' },
    { value: 'campaign-update', label: 'Campaign Update Template' },
    { value: 'payment-reminder', label: 'Payment Reminder Template' },
  ];

  const handleNext = () => {
    setActiveStep((prev) => prev + 1);
  };

  const handleBack = () => {
    setActiveStep((prev) => prev - 1);
  };

  const handleSubmit = () => {
    const notificationData = {
      title,
      message,
      type,
      category,
      recipientType,
      recipients: recipientType === 'specific' ? recipients : undefined,
      priority,
      schedule,
      scheduleDate: schedule ? scheduleDate : undefined,
    };
    onSend(notificationData);
    handleReset();
  };

  const handleReset = () => {
    setActiveStep(0);
    setTitle('');
    setMessage('');
    setType('email');
    setCategory('donation');
    setRecipientType('admin');
    setRecipients([]);
    setPriority('medium');
    setSchedule(false);
    setScheduleDate('');
    setTemplate('');
  };

  const handleClose = () => {
    handleReset();
    onClose();
  };

  const getStepContent = (step: number) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <FormControl fullWidth>
              <InputLabel>Notification Type</InputLabel>
              <Select
                value={type}
                label="Notification Type"
                onChange={(e) => setType(e.target.value as any)}
              >
                <MenuItem value="email">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Email fontSize="small" />
                    Email
                  </Box>
                </MenuItem>
                <MenuItem value="sms">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Sms fontSize="small" />
                    SMS
                  </Box>
                </MenuItem>
                <MenuItem value="push">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <NotificationImportant fontSize="small" />
                    Push Notification
                  </Box>
                </MenuItem>
                <MenuItem value="in-app">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Forum fontSize="small" />
                    In-App Notification
                  </Box>
                </MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Template</InputLabel>
              <Select
                value={template}
                label="Template"
                onChange={(e) => setTemplate(e.target.value)}
              >
                <MenuItem value="">No Template</MenuItem>
                {templateOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              fullWidth
              required
              helperText="Enter a clear and concise title"
            />

            <TextField
              label="Message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              fullWidth
              multiline
              rows={4}
              required
              helperText="Enter the notification message content"
            />

            <Grid container spacing={2}>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    value={category}
                    label="Category"
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {categoryOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6}>
                <FormControl fullWidth>
                  <InputLabel>Priority</InputLabel>
                  <Select
                    value={priority}
                    label="Priority"
                    onChange={(e) => setPriority(e.target.value as any)}
                  >
                    {priorityOptions.map((option) => (
                      <MenuItem key={option.value} value={option.value}>
                        {option.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </Box>
        );

      case 1:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <FormControl fullWidth>
              <InputLabel>Recipient Type</InputLabel>
              <Select
                value={recipientType}
                label="Recipient Type"
                onChange={(e) => setRecipientType(e.target.value as any)}
              >
                {recipientOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {recipientType === 'specific' && (
              <Autocomplete
                multiple
                freeSolo
                options={[]}
                value={recipients}
                onChange={(event, newValue) => setRecipients(newValue)}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip label={option} size="small" {...getTagProps({ index })} key={option} />
                  ))
                }
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Recipients"
                    placeholder="Enter email addresses or user IDs"
                    helperText="Add recipients by typing and pressing Enter"
                  />
                )}
              />
            )}

            {recipientType === 'all' && (
              <Box sx={{ p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
                <Typography variant="body2" color="info.dark">
                  <Info fontSize="small" sx={{ verticalAlign: 'middle', mr: 1 }} />
                  This notification will be sent to all users in the system.
                </Typography>
              </Box>
            )}

            {recipientType === 'admin' && (
              <Box sx={{ p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
                <Typography variant="body2" color="info.dark">
                  <Info fontSize="small" sx={{ verticalAlign: 'middle', mr: 1 }} />
                  This notification will be sent to all administrators.
                </Typography>
              </Box>
            )}

            {recipientType === 'donor' && (
              <Box sx={{ p: 2, bgcolor: 'info.light', borderRadius: 1 }}>
                <Typography variant="body2" color="info.dark">
                  <Info fontSize="small" sx={{ verticalAlign: 'middle', mr: 1 }} />
                  This notification will be sent to all donors.
                </Typography>
              </Box>
            )}
          </Box>
        );

      case 2:
        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <FormControlLabel
              control={
                <Switch
                  checked={schedule}
                  onChange={(e) => setSchedule(e.target.checked)}
                  color="primary"
                />
              }
              label={
                <Box>
                  <Typography>Schedule Notification</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Send at a later time
                  </Typography>
                </Box>
              }
            />

            {schedule && (
              <>
                <TextField
                  label="Schedule Date & Time"
                  type="datetime-local"
                  value={scheduleDate}
                  onChange={(e) => setScheduleDate(e.target.value)}
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  helperText="Select when to send this notification"
                />

                <Box sx={{ p: 2, bgcolor: 'warning.light', borderRadius: 1 }}>
                  <Typography variant="body2">
                    <Schedule fontSize="small" sx={{ verticalAlign: 'middle', mr: 1 }} />
                    This notification will be scheduled and sent at the specified time.
                  </Typography>
                </Box>
              </>
            )}

            {!schedule && (
              <Box sx={{ p: 2, bgcolor: 'success.light', borderRadius: 1 }}>
                <Typography variant="body2" color="success.dark">
                  <Send fontSize="small" sx={{ verticalAlign: 'middle', mr: 1 }} />
                  This notification will be sent immediately.
                </Typography>
              </Box>
            )}

            <Divider />

            <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
              <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                Summary
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Type
                  </Typography>
                  <Typography variant="body2">{type.toUpperCase()}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Category
                  </Typography>
                  <Typography variant="body2">{category}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Recipients
                  </Typography>
                  <Typography variant="body2">
                    {recipientType === 'all' ? 'All Users' :
                     recipientType === 'admin' ? 'Administrators' :
                     recipientType === 'donor' ? 'Donors' :
                     `${recipients.length} specific users`}
                  </Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">
                    Priority
                  </Typography>
                  <Typography variant="body2">{priority}</Typography>
                </Grid>
              </Grid>
            </Box>
          </Box>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { borderRadius: 2 }
      }}
    >
      <DialogTitle sx={{ m: 0, p: 3, pb: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6" fontWeight="bold">
            Send Notification
          </Typography>
          <IconButton onClick={handleClose}>
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ p: 3 }}>
        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {getStepContent(activeStep)}
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button onClick={handleClose}>Cancel</Button>
        <Button onClick={handleBack} disabled={activeStep === 0}>
          Back
        </Button>
        {activeStep === steps.length - 1 ? (
          <Button variant="contained" onClick={handleSubmit}>
            {schedule ? 'Schedule' : 'Send Now'}
          </Button>
        ) : (
          <Button variant="contained" onClick={handleNext}>
            Next
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default SendNotificationDialog;