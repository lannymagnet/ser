import { useState } from 'react';
import { Box, Button, Card, CardContent, Chip, Stack, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Typography } from '@mui/material';
import HistoryRoundedIcon from '@mui/icons-material/HistoryRounded';
import AuditDialog from './AuditDialog.jsx';
import { formatDate } from '../../utils/usage.js';

export default function AnomaliesTab({ anomalies }) {
  const [selected, setSelected] = useState(null);
  const [commentsByIssue, setCommentsByIssue] = useState({});
  const addComment = (issueId, comment) => setCommentsByIssue((current) => ({
    ...current,
    [issueId]: [...(current[issueId] || []), comment],
  }));

  return (
    <>
      <Card variant="outlined" className="table-card">
        <CardContent className="table-card-head flex items-center justify-between gap-4 !p-4">
          <Box><Typography variant="h6">Data quality findings</Typography><Typography variant="body2" color="text.secondary">Review the source records and add context for follow-up.</Typography></Box>
          <Chip label={`${anomalies.length} findings`} color={anomalies.length ? 'warning' : 'success'} variant="outlined" size="small" />
        </CardContent>
        <TableContainer className="table-scroll">
          <Table aria-label="Data anomalies">
            <TableHead><TableRow><TableCell>Date</TableCell><TableCell>Service</TableCell><TableCell>Finding</TableCell><TableCell>Severity</TableCell><TableCell>Comments</TableCell><TableCell align="right">Audit trail</TableCell></TableRow></TableHead>
            <TableBody>
              {anomalies.map((issue) => {
                const commentCount = (commentsByIssue[issue.id] || []).length;
                return (
                  <TableRow key={issue.id} className="flagged-row">
                    <TableCell className="muted-cell">{formatDate(issue.date)}</TableCell>
                    <TableCell><Typography className="service-name">{issue.service}</Typography></TableCell>
                    <TableCell><Box><Typography className="issue-title">{issue.title}</Typography><Typography className="issue-description">{issue.description}</Typography></Box></TableCell>
                    <TableCell><Chip label={issue.severity === 'high' ? 'High' : 'Review'} size="small" color={issue.severity === 'high' ? 'error' : 'warning'} variant="outlined" /></TableCell>
                    <TableCell><Chip label={commentCount} size="small" variant="outlined" /></TableCell>
                    <TableCell align="right"><Button size="small" startIcon={<HistoryRoundedIcon />} onClick={() => setSelected(issue)}>View audit</Button></TableCell>
                  </TableRow>
                );
              })}
              {!anomalies.length && <TableRow><TableCell colSpan={6} align="center"><Typography color="text.secondary" className="py-5">No findings match the current filters.</Typography></TableCell></TableRow>}
            </TableBody>
          </Table>
        </TableContainer>
        <Box className="table-footnote">Source values are preserved. Exact duplicate rows are excluded from overview totals, but remain visible here.</Box>
      </Card>
      <AuditDialog issue={selected} comments={selected ? commentsByIssue[selected.id] || [] : []} onClose={() => setSelected(null)} onAddComment={addComment} />
    </>
  );
}
