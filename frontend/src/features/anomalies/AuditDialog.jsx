import { useMemo, useState } from 'react';
import { Box, Button, Card, CardContent, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Divider, IconButton, Stack, TextField, Typography } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import ChatBubbleOutlineRoundedIcon from '@mui/icons-material/ChatBubbleOutlineRounded';
import { formatDate } from '../../utils/usage.js';

function Timeline({ issue, comments }) {
  const events = useMemo(() => [
    { label: 'Detected', detail: issue.title, date: issue.date, time: 'Source scan', color: '#bf7a16' },
    ...comments.map((comment) => ({ label: 'Comment', detail: comment.text, date: comment.createdAt.slice(0, 10), time: new Date(comment.createdAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }), color: '#176b5b' })),
  ], [issue, comments]);
  return (
    <Box className="timeline-scroll overflow-x-auto py-2">
      <Box className="horizontal-timeline" sx={{ minWidth: Math.max(events.length * 205, 420) }}>
        {events.map((event, index) => (
          <Box className="timeline-event min-w-44 flex-1" key={`${event.label}-${index}`}>
            <Box className="timeline-track mb-2.5">
              {index > 0 && <span className="timeline-line before" />}
              <span className="timeline-dot" style={{ backgroundColor: event.color }} />
              {index < events.length - 1 && <span className="timeline-line after" />}
            </Box>
            <Typography className="timeline-label">{event.label}</Typography>
            <Typography className="timeline-date mt-1">{formatDate(event.date)} · {event.time}</Typography>
            <Typography className="timeline-detail mt-1.5">{event.detail}</Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export default function AuditDialog({ issue, comments = [], onClose, onAddComment }) {
  const [draft, setDraft] = useState('');
  if (!issue) return null;
  const submitComment = () => {
    const text = draft.trim();
    if (!text) return;
    onAddComment(issue.id, { text, createdAt: new Date().toISOString() });
    setDraft('');
  };
  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md" aria-labelledby="audit-title">
      <DialogTitle className="dialog-title gap-4 !p-5 sm:!px-6">
        <Box><Typography className="eyebrow">AUDIT TRAIL · {issue.date}</Typography><Typography id="audit-title" variant="h6">{issue.title}</Typography></Box>
        <IconButton onClick={onClose} aria-label="Close audit trail"><CloseRoundedIcon /></IconButton>
      </DialogTitle>
      <DialogContent dividers className="audit-content !p-5 sm:!p-6">
        <Stack className="flex flex-col gap-6">
          <Card variant="outlined" className="issue-summary">
            <CardContent>
              <Stack direction="row" alignItems="center" className="mb-2 gap-2">
                <Chip size="small" label={issue.severity === 'high' ? 'High attention' : 'Review'} color={issue.severity === 'high' ? 'error' : 'warning'} variant="outlined" />
                <Typography variant="body2" color="text.secondary">{issue.service}</Typography>
              </Stack>
              <Typography variant="body2">{issue.description}</Typography>
            </CardContent>
          </Card>

          <Box>
            <Stack direction="row" alignItems="center" className="mb-3 gap-2">
              <Typography variant="h6">History</Typography>
              <Chip size="small" variant="outlined" label={`${comments.length} ${comments.length === 1 ? 'comment' : 'comments'}`} />
            </Stack>
            <Timeline issue={issue} comments={comments} />
          </Box>

          <Box>
            <Typography variant="h6" className="mb-3">Source values</Typography>
            {!issue.sourceRows.length ? <Typography variant="body2" color="text.secondary">No source row exists for this finding.</Typography> : (
              <Stack className="flex flex-col gap-2">
                {issue.sourceRows.map((row, index) => (
                  <Card variant="outlined" key={`${row.date}-${row.service}-${index}`}>
                    <CardContent className="source-record !p-4">
                      <Typography className="source-record-label mb-2.5">{row.service} · {row.date}</Typography>
                      <Box className="source-fields gap-3">
                        {Object.entries(row).map(([key, value]) => <Box key={key} className="space-y-0.5"><Typography className="field-label">{key}</Typography><Typography className="field-value">{value == null ? 'null' : String(value)}</Typography></Box>)}
                      </Box>
                    </CardContent>
                  </Card>
                ))}
              </Stack>
            )}
          </Box>

          <Box>
            <Typography variant="h6" className="mb-3">Comments</Typography>
            {comments.length > 0 && <Stack className="mb-3 flex flex-col gap-2">{comments.map((comment, index) => <Card variant="outlined" key={`${comment.createdAt}-${index}`}><CardContent className="comment-card gap-4 !p-3"><Typography variant="body2">{comment.text}</Typography><Typography variant="caption" color="text.secondary">{new Date(comment.createdAt).toLocaleString()}</Typography></CardContent></Card>)}</Stack>}
            <Stack direction={{ xs: 'column', sm: 'row' }} className="gap-2">
              <TextField value={draft} onChange={(event) => setDraft(event.target.value)} size="small" fullWidth placeholder="Add a review comment…" inputProps={{ maxLength: 500 }} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); submitComment(); } }} />
              <Button startIcon={<ChatBubbleOutlineRoundedIcon />} variant="contained" onClick={submitComment} disabled={!draft.trim()}>Add comment</Button>
            </Stack>
            <Typography variant="caption" color="text.secondary" className="mt-2 block">Comments are held in this frontend preview until backend persistence is connected.</Typography>
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions><Button onClick={onClose} color="inherit">Close</Button></DialogActions>
    </Dialog>
  );
}
