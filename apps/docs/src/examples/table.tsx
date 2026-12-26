import { Badge } from '@quirk-ui/react/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@quirk-ui/react/table';

const rows = [
  { name: 'website', branch: 'main', status: 'success' },
  { name: 'api', branch: 'feature/search', status: 'warning' },
  { name: 'worker', branch: 'main', status: 'error' },
] as const;

export default function Example() {
  return (
    <div style={{ width: '100%', overflowX: 'auto' }}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Project</TableHead>
            <TableHead>Branch</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.name}>
              <TableCell>{row.name}</TableCell>
              <TableCell>{row.branch}</TableCell>
              <TableCell>
                <Badge dot variant={row.status}>
                  {row.status}
                </Badge>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
