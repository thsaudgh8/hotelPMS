import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Box,
  Typography,
  Link,
  Avatar,
  Paper,
  CssBaseline,
  Grid,
  Fade,
  Divider,
  Button,
  Snackbar,
  Alert
} from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import GoogleIcon from '@mui/icons-material/Google'; // 구글 아이콘
import { createTheme, ThemeProvider } from '@mui/material/styles';
import RegisterForm from '../components/RegisterForm';

// 커스텀 테마 정의 (기존과 동일)
const theme = createTheme({
    palette: {
      primary: { main: '#5E35B1' },
      secondary: { main: '#FFC107' },
      background: { default: '#f4f5f7' },
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h5: { fontWeight: 700 },
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: { borderRadius: 8, textTransform: 'none', padding: '10px 15px' },
        },
      },
      MuiTextField: {
        styleOverrides: {
          root: {
            '& .MuiOutlinedInput-root': {
              borderRadius: 8,
              transition: 'all 0.3s',
              '&.Mui-focused': {
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#5E35B1',
                  borderWidth: '2px',
                },
                boxShadow: '0 0 10px rgba(94, 53, 177, 0.2)',
              },
            },
          },
        },
      },
    },
});

const Register = () => {
  const navigate = useNavigate();
  // 스낵바 알림 상태 관리
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: '',
    severity: 'success'
  });

  // 회원가입 성공 시 호출될 콜백 함수
  const handleRegisterSuccess = (userData) => {
    setSnackbar({
      open: true,
      message: '회원가입이 완료되었습니다. 잠시 후 로그인 페이지로 이동합니다.',
      severity: 'success'
    });
    setTimeout(() => {
      navigate('/login');
    }, 2500);
  };

  // 회원가입 실패 시 호출될 콜백 함수
  const handleRegisterError = (errorMessage) => {
    setSnackbar({
      open: true,
      message: errorMessage,
      severity: 'error'
    });
  };

  // 스낵바 닫기 핸들러
  const handleCloseSnackbar = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  return (
    <ThemeProvider theme={theme}>
      {/* 1. 동적 배경 추가 */}
      <Box sx={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: -1, backgroundImage: 'url(https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=2070&auto=format&fit=crop)', backgroundSize: 'cover', backgroundPosition: 'center', filter: 'blur(4px)' }} />
      <Box sx={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: -1, backgroundColor: 'rgba(0, 0, 0, 0.3)' }} />

      <CssBaseline />
      <Fade in={true} timeout={800}>
        <Container component="main" maxWidth="sm" sx={{ my: 8 }}>
          {/* 2. 유리 재질 효과(Glassmorphism) 적용 */}
          <Paper
            elevation={12}
            sx={{
              padding: { xs: 3, sm: 5 },
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              borderRadius: 4,
              backgroundColor: 'rgba(255, 255, 255, 0.8)',
              backdropFilter: 'blur(10px)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
            }}
          >
            <Avatar sx={{ m: 1, bgcolor: 'primary.main' }}>
              <LockOutlinedIcon />
            </Avatar>
            <Typography component="h1" variant="h5" sx={{ mb: 3 }}>
              Dev Hotel 회원가입
            </Typography>

            <RegisterForm onSuccess={handleRegisterSuccess} onError={handleRegisterError} />

            {/* 3. 소셜 로그인 기능 추가 */}
            <Box sx={{ width: '100%', mt: 3 }}>
                <Divider sx={{ mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">또는</Typography>
                </Divider>
                <Button fullWidth variant="outlined" startIcon={<GoogleIcon />} sx={{ color: 'text.primary', borderColor: 'grey.400', '&:hover': { borderColor: 'primary.main', backgroundColor: 'action.hover' }}}>
                    Google 계정으로 계속하기
                </Button>
            </Box>

            <Grid container justifyContent="flex-end" sx={{ mt: 3 }}>
              <Grid item>
                <Link component={RouterLink} to="/login" variant="body2">
                  이미 계정이 있으신가요? 로그인
                </Link>
              </Grid>
            </Grid>
          </Paper>
        </Container>
      </Fade>

      {/* 4. 스낵바(Snackbar) 알림 컴포넌트 */}
      <Snackbar open={snackbar.open} autoHideDuration={6000} onClose={handleCloseSnackbar} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert onClose={handleCloseSnackbar} severity={snackbar.severity} sx={{ width: '100%' }} variant="filled">
          {snackbar.message}
        </Alert>
      </Snackbar>
    </ThemeProvider>
  );
};

export default Register;