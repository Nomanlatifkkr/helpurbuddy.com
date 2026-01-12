import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
} from '@mui/material';
import type { Donor } from './DonorsTable';

interface Props {
  open: boolean;
  donor: Donor | null;
  onClose: () => void;
  onConfirm: () => void;
}

const DeleteDonorModal = ({ open, donor, onClose, onConfirm }: Props) => {
  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>Delete Donor</DialogTitle>
      <DialogContent>
        <Typography>
          Are you sure you want to delete <b>{donor?.name}</b>?
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button onClick={onConfirm} color="error" variant="contained">
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DeleteDonorModal;
