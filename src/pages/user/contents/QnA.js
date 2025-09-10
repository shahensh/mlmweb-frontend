import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  CircularProgress,
  Alert,
  Chip,
  Divider
} from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { qna as qnaApi } from '../../../services/api';
import { format } from 'date-fns';

const QnA = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [newQuestion, setNewQuestion] = useState('');

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const data = await qnaApi.getAll();
      setQuestions(Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : []);
      setError('');
    } catch (err) {
      setError('Failed to load questions');
      setQuestions([]);
      console.error('Error loading questions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const handleAskQuestion = async () => {
    try {
      if (!newQuestion.trim()) {
        setError('Question is required');
        return;
      }

      await qnaApi.askQuestion(newQuestion);
      setOpenDialog(false);
      setNewQuestion('');
      fetchQuestions();
    } catch (err) {
      setError('Failed to submit question');
      console.error('Error submitting question:', err);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="200px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Questions & Answers</Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={() => setOpenDialog(true)}
        >
          Ask Question
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {questions.length === 0 ? (
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography color="textSecondary">
            You haven't asked any questions yet. Click the "Ask Question" button to get started!
          </Typography>
        </Paper>
      ) : (
        questions.map((q) => (
          <Paper key={q._id} sx={{ p: 3, mb: 2 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
              <Typography variant="subtitle2" color="textSecondary">
                Asked on {format(new Date(q.createdAt), 'MMM d, yyyy')}
              </Typography>
              <Chip
                label={q.status}
                color={q.status === 'answered' ? 'success' : 'warning'}
                size="small"
              />
            </Box>
            
            <Typography variant="h6" gutterBottom>
              {q.question}
            </Typography>

            {q.answer && (
              <>
                <Divider sx={{ my: 2 }} />
                <Box>
                  <Typography variant="subtitle2" color="primary" gutterBottom>
                    Answered by {q.answeredBy?.firstName} {q.answeredBy?.lastName} on{' '}
                    {format(new Date(q.answeredAt), 'MMM d, yyyy')}
                  </Typography>
                  <Typography>{q.answer}</Typography>
                </Box>
              </>
            )}
          </Paper>
        ))
      )}

      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Ask a Question</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Your Question"
            fullWidth
            multiline
            rows={4}
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleAskQuestion} variant="contained" color="primary">
            Submit Question
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default QnA; 