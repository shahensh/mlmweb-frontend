import React from 'react';
import { Box, Typography, Paper, Grid, Card, CardContent, CardActionArea } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import {
  QuestionAnswer as QnAIcon,
  QuestionMark as FAQIcon,
  School as CoursesIcon,
  Videocam as WebinarIcon,
  Article as NewsIcon,
  Folder as ResourcesIcon
} from '@mui/icons-material';

const ContentCard = ({ title, description, icon, path }) => {
  const navigate = useNavigate();
  
  return (
    <Card sx={{ height: '100%' }}>
      <CardActionArea 
        onClick={() => navigate(path)}
        sx={{ height: '100%' }}
      >
        <CardContent sx={{ 
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          p: 3
        }}>
          {icon}
          <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
            {title}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {description}
          </Typography>
        </CardContent>
      </CardActionArea>
    </Card>
  );
};

const Contents = () => {
  const contentSections = [
    {
      title: 'Courses',
      description: 'Access your online training courses and learning materials',
      icon: <CoursesIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
      path: '/user/contents/courses'
    },
    {
      title: 'Webinars',
      description: 'Watch live and recorded webinar sessions',
      icon: <WebinarIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
      path: '/user/contents/webinars'
    },
    {
      title: 'FAQ',
      description: 'Find answers to frequently asked questions',
      icon: <FAQIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
      path: '/user/contents/faq'
    },
    {
      title: 'Q&A',
      description: 'Ask questions and get answers from our team',
      icon: <QnAIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
      path: '/user/contents/qna'
    },
    {
      title: 'Resources',
      description: 'Download helpful resources and materials',
      icon: <ResourcesIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
      path: '/user/contents/resources'
    },
    {
      title: 'News',
      description: 'Stay updated with latest announcements',
      icon: <NewsIcon sx={{ fontSize: 40, color: 'primary.main' }} />,
      path: '/user/contents/news'
    }
  ];

  return (
    <Box sx={{ p: 3 }}>
      <Paper sx={{ p: 3, mb: 4, backgroundColor: 'rgba(255, 255, 255, 0.7)', backdropFilter: 'blur(10px)' }}>
        <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 2 }}>
          Contents
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Access all your member content: courses, webinars, FAQs, Q&A, resources, and news.
        </Typography>
      </Paper>

      <Grid container spacing={3}>
        {contentSections.map((section) => (
          <Grid item xs={12} sm={6} md={4} key={section.title}>
            <ContentCard {...section} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default Contents; 