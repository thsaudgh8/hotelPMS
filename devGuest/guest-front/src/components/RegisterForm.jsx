import React, { useState, useEffect } from 'react';
import {
  Box,
  TextField,
  Button,
  InputAdornment,
  IconButton,
  CircularProgress,
  FormControlLabel,
  Checkbox,
  Link,
  Typography,
  LinearProgress
} from '@mui/material';
import { Visibility, VisibilityOff } from '@mui/icons-material';
import { authService } from '../services/hotelService'; // 경로는 실제 프로젝트에 맞게 수정해주세요.
import zxcvbn from 'zxcvbn';

const RegisterForm = ({ onSuccess, onError }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    confirmPassword: '',
    email: '',
    name: '',
    phone: ''
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState({ username: false, email: false });
  const [agreed, setAgreed] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  // Debouncing useEffect (기존과 동일)
  useEffect(() => {
    const handler = setTimeout(() => {
      if (formData.username && formData.username.length >= 3) {
        checkUsername(formData.username);
      }
    }, 500);
    return () => clearTimeout(handler);
  }, [formData.username]);

  useEffect(() => {
    const handler = setTimeout(() => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (formData.email && emailRegex.test(formData.email)) {
        checkEmail(formData.email);
      }
    }, 500);
    return () => clearTimeout(handler);
  }, [formData.email]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    if (name === 'password') {
      setPasswordStrength(zxcvbn(value).score);
    }
  };

  const checkUsername = async (username) => {
    if (!username || username.length < 3) return;
    setChecking(prev => ({ ...prev, username: true }));
    try {
      const response = await authService.checkUsername(username);
      if (!response.data.available) {
        setErrors(prev => ({ ...prev, username: '이미 사용 중인 사용자명입니다.' }));
      }
    } catch (error) {
      console.error('Username check failed:', error);
    } finally {
      setChecking(prev => ({ ...prev, username: false }));
    }
  };

  const checkEmail = async (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) return;
    setChecking(prev => ({ ...prev, email: true }));
    try {
      const response = await authService.checkEmail(email);
      if (!response.data.available) {
        setErrors(prev => ({ ...prev, email: '이미 사용 중인 이메일입니다.' }));
      }
    } catch (error) {
      console.error('Email check failed:', error);
    } finally {
      setChecking(prev => ({ ...prev, email: false }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.username || formData.username.length < 3) newErrors.username = '사용자명은 3자 이상이어야 합니다.';
    if (!formData.password || formData.password.length < 6) newErrors.password = '비밀번호는 6자 이상이어야 합니다.';
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = '비밀번호가 일치하지 않습니다.';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email || !emailRegex.test(formData.email)) newErrors.email = '올바른 이메일 형식을 입력해주세요.';
    if (!formData.name || formData.name.length < 2) newErrors.name = '이름은 2자 이상이어야 합니다.';
    if (formData.phone) {
        const phoneRegex = /^01[016789]-?\d{3,4}-?\d{4}$/;
        if (!phoneRegex.test(formData.phone)) newErrors.phone = '올바른 전화번호 형식을 입력해주세요. (예: 010-1234-5678)';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!agreed) {
      onError('서비스 이용약관 및 개인정보처리방침에 동의해주세요.');
      return;
    }
    if (!validateForm()) return;

    setLoading(true);
    try {
      const [usernameCheck, emailCheck] = await Promise.all([
        authService.checkUsername(formData.username),
        authService.checkEmail(formData.email)
      ]);
      if (!usernameCheck.data.available) {
        setErrors(prev => ({ ...prev, username: '이미 사용 중인 사용자명입니다.' }));
        setLoading(false);
        return;
      }
      if (!emailCheck.data.available) {
        setErrors(prev => ({ ...prev, email: '이미 사용 중인 이메일입니다.' }));
        setLoading(false);
        return;
      }
      const response = await authService.register({ ...formData });
      onSuccess(response.data);
    } catch (error) {
      onError(error.message || '회원가입 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const strengthColor = () => {
    switch (passwordStrength) {
      case 0: case 1: return 'error';
      case 2: return 'warning';
      case 3: case 4: return 'success';
      default: return 'grey';
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>
        {/* 내부의 Alert는 제거되었습니다. */}
        <TextField margin="normal" required fullWidth id="username" label="사용자명" name="username" value={formData.username} onChange={handleChange} error={!!errors.username} helperText={errors.username || '로그인 시 사용할 ID (3자 이상)'} InputProps={{ endAdornment: checking.username && <InputAdornment position="end"><CircularProgress size={20} /></InputAdornment> }} />
        <TextField margin="normal" required fullWidth name="password" label="비밀번호" type={showPassword ? 'text' : 'password'} id="password" value={formData.password} onChange={handleChange} error={!!errors.password} helperText={errors.password || '6자 이상의 비밀번호를 입력해주세요'} InputProps={{ endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowPassword(!showPassword)} edge="end">{showPassword ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment> }} />
        {formData.password && (
            <Box sx={{ mt: 1, mb: 1 }}>
                <LinearProgress variant="determinate" value={((passwordStrength + 1) / 5) * 100} color={strengthColor()} sx={{ height: '8px', borderRadius: '4px' }}/>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'right', mt: 0.5 }}>보안 강도: {['매우 약함', '약함', '보통', '강함', '매우 강함'][passwordStrength]}</Typography>
            </Box>
        )}
        <TextField margin="normal" required fullWidth name="confirmPassword" label="비밀번호 확인" type={showConfirmPassword ? 'text' : 'password'} id="confirmPassword" value={formData.confirmPassword} onChange={handleChange} error={!!errors.confirmPassword} helperText={errors.confirmPassword} InputProps={{ endAdornment: <InputAdornment position="end"><IconButton onClick={() => setShowConfirmPassword(!showConfirmPassword)} edge="end">{showConfirmPassword ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment> }} />
        <TextField margin="normal" required fullWidth id="email" label="이메일 주소" name="email" value={formData.email} onChange={handleChange} error={!!errors.email} helperText={errors.email} InputProps={{ endAdornment: checking.email && <InputAdornment position="end"><CircularProgress size={20} /></InputAdornment> }} />
        <TextField margin="normal" required fullWidth id="name" label="이름" name="name" value={formData.name} onChange={handleChange} error={!!errors.name} helperText={errors.name} />
        <TextField margin="normal" fullWidth id="phone" label="전화번호 (선택사항)" name="phone" placeholder="010-1234-5678" value={formData.phone} onChange={handleChange} error={!!errors.phone} helperText={errors.phone} />
        <FormControlLabel control={<Checkbox color="primary" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />} label={<Typography variant="body2"><Link href="/terms" target="_blank" rel="noopener">서비스 이용약관</Link> 및 <Link href="/privacy" target="_blank" rel="noopener">개인정보처리방침</Link>에 동의합니다.</Typography>} sx={{ mt: 1 }} />
        <Button type="submit" fullWidth variant="contained" sx={{ mt: 3, mb: 2 }} disabled={loading || !agreed}>
            {loading ? <CircularProgress size={24} color="inherit" /> : '회원가입'}
        </Button>
    </Box>
  );
};

export default RegisterForm;