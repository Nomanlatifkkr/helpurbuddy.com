import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  IconButton,
  Box,
  Chip,
} from '@mui/material';
import { Edit, Delete, ToggleOn, ToggleOff } from '@mui/icons-material';

export interface Donor {
  id: string;
  name: string;
  email: string;
  phone: string;

}

interface Props {
  donors: Donor[];
  onEdit: (donor: Donor) => void;
  onDelete: (donor: Donor) => void;

}

const DonorsTable = ({ donors, onEdit, onDelete }: Props) => {
  return (
    <Box sx={{ overflowX: 'auto' }}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>Name</TableCell>
            <TableCell>Email</TableCell>
            <TableCell>Phone</TableCell>
           
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>

        <TableBody>
          {donors.map(donor => (
            <TableRow key={donor.id}>
              <TableCell>{donor.name}</TableCell>
              <TableCell>{donor.email}</TableCell>
              <TableCell>{donor.phone}</TableCell>
              <TableCell align="right">
                <IconButton onClick={() => onEdit(donor)} color="primary">
                  <Edit fontSize="small" />
                </IconButton>
                <IconButton onClick={() => onDelete(donor)} color="error">
                  <Delete fontSize="small" />
                </IconButton>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Box>
  );
};

export default DonorsTable;