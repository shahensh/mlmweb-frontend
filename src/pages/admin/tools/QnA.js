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
  Divider,
  IconButton
} from '@mui/material';
import {
  Delete as DeleteIcon,
  QuestionAnswer as AnswerIcon
} from '@mui/icons-material';
import { qna as qnaApi } from '../../../services/api';
import { format } from 'date-fns';

const QnA = () => {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState(null);
  const [answer, setAnswer] = useState('');

  const fetchQuestions = async () => {
    try {
      setLoading(true);
      const data = await qnaApi.getAll();
      setQuestions(data);
      setError('');
    } catch (err) {
      setError('Failed to load questions');
      console.error('Error loading questions:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const handleOpenAnswerDialog = (question) => {
    setSelectedQuestion(question);
    setAnswer(question.answer || '');
    setOpenDialog(true);
  };

  const handleAnswerQuestion = async () => {
    try {
      if (!answer.trim()) {
        setError('Answer is required');
        return;
      }

      await qnaApi.answerQuestion(selectedQuestion._id, answer);
      setOpenDialog(false);
      setSelectedQuestion(null);
      setAnswer('');
      fetchQuestions();
    } catch (err) {
      setError('Failed to submit answer');
      console.error('Error submitting answer:', err);
    }
  };

  const handleDeleteQuestion = async (id) => {
    if (!window.confirm('Are you sure you want to delete this question?')) return;
    
    try {
      await qnaApi.deleteQuestion(id);
      fetchQuestions();
    } catch (err) {
      setError('Failed to delete question');
      console.error('Error deleting question:', err);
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
      <Typography variant="h4" gutterBottom>
        Q&A Management
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {questions.length === 0 ? (
        <Paper sx={{ p: 3, textAlign: 'center' }}>
          <Typography color="textSecondary">
            No questions have been asked yet.
          </Typography>
        </Paper>
      ) : (
        questions.map((q) => (
          <Paper key={q._id} sx={{ p: 3, mb: 2 }}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
              <Box>
                <Typography variant="subtitle2" color="textSecondary">
                  Asked by {q.user?.firstName} {q.user?.lastName} ({q.user?.email})
                </Typography>
                <Typography variant="subtitle2" color="textSecondary">
                  on {format(new Date(q.createdAt), 'MMM d, yyyy')}
                </Typography>
              </Box>
              <Box>
                <Chip
                  label={q.status}
                  color={q.status === 'answered' ? 'success' : 'warning'}
                  size="small"
                  sx={{ mr: 1 }}
                />
                <IconButton
                  size="small"
                  color="primary"
                  onClick={() => handleOpenAnswerDialog(q)}
                  title={q.status === 'answered' ? 'Edit Answer' : 'Answer Question'}
                >
                  <AnswerIcon />
                </IconButton>
                <IconButton
                  size="small"
                  color="error"
                  onClick={() => handleDeleteQuestion(q._id)}
                  title="Delete Question"
                >
                  <DeleteIcon />
                </IconButton>
              </Box>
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
        <DialogTitle>
          {selectedQuestion?.status === 'answered' ? 'Edit Answer' : 'Answer Question'}
        </DialogTitle>
        <DialogContent>
          <Typography variant="subtitle2" color="textSecondary" gutterBottom>
            Question:
          </Typography>
          <Typography paragraph>{selectedQuestion?.question}</Typography>
          <TextField
            autoFocus
            margin="dense"
            label="Your Answer"
            fullWidth
            multiline
            rows={4}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button onClick={handleAnswerQuestion} variant="contained" color="primary">
            {selectedQuestion?.status === 'answered' ? 'Update Answer' : 'Submit Answer'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default QnA; 