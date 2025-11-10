import React, { useState, useEffect } from 'react';
import {
  Box, Container, Paper, Typography, TextField, Button, Snackbar, Alert,
  CircularProgress, InputAdornment, Dialog, DialogActions,
  DialogContent, DialogContentText, DialogTitle, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Pagination,
  Skeleton
} from '@mui/material';
import { Campaign, Person, Title, Message, Send, Clear, Inbox } from '@mui/icons-material';
import { useAuth } from '../../contexts/AuthContext';
import { apiPost, apiGet } from '../../services/api';

const MESSAGE_MAX_LENGTH = 1000;

const AdminNotifications = () => {
  const { user } = useAuth();

  // recipient now holds a username string entered by admin. Empty => broadcast to all
  const [recipient, setRecipient] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);

  const [selectedNotification, setSelectedNotification] = useState(null);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);

  const [users, setUsers] = useState([]);
  const [userLoading, setUserLoading] = useState(false);

  const [recentNotifications, setRecentNotifications] = useState([]);
  const [listLoading, setListLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // --- 최근 발송 내역 불러오기 ---
  const fetchRecentNotifications = async (pageToFetch = 0) => {
    if (!user?.username) {
      console.error("사용자 정보가 없습니다.");
      setSnackbar({ 
        open: true, 
        message: '사용자 인증이 필요합니다.', 
        severity: 'error' 
      });
      return;
    }

    setListLoading(true);
    try {
      const response = await apiGet(`/admin/notifications/recent?page=${pageToFetch}&size=10`);
      console.log("최근 발송 내역 API 응답:", response);

      // API 응답 구조에 따라 데이터 처리
      let notifications = [];
      let pageNumber = 0;
      let totalPageCount = 1;

      if (!response) {
        throw new Error('서버로부터 응답을 받지 못했습니다.');
      }

      if (response.data && Array.isArray(response.data.content)) {
        // { data: { content: [] } } 형태 응답 (가장 일반적)
        notifications = response.data.content;
        pageNumber = response.data.number;
        totalPageCount = response.data.totalPages;
      } else if (response.content && Array.isArray(response.content)) {
        // Spring Data JPA Page 객체 응답
        notifications = response.content;
        pageNumber = response.number;
        totalPageCount = response.totalPages;
      } else if (Array.isArray(response.data)) {
        // { data: [] } 형태 응답
        notifications = response.data;
      } else if (Array.isArray(response)) {
        // 배열 응답
        notifications = response;
      } else {
        throw new Error('알 수 없는 응답 형식입니다.');
      }

      if (!Array.isArray(notifications)) {
        throw new Error('올바르지 않은 알림 데이터 형식입니다.');
      }

      console.log("처리된 알림 데이터:", notifications);
      
      setRecentNotifications(notifications);
      setPage(pageNumber || 0);
      setTotalPages(Math.min(totalPageCount || 1, 5));
    } catch (error) {
      console.error("최근 발송 내역 로드 실패:", error);
      setSnackbar({ open: true, message: '최근 발송 내역을 불러오는 데 실패했습니다.', severity: 'error' });
    } finally {
      setListLoading(false);
    }
  };

  // --- 사용자 목록 불러오기 ---
  useEffect(() => {
    if (!user?.username) {
      setSnackbar({ 
        open: true, 
        message: '관리자 권한이 필요합니다.', 
        severity: 'error' 
      });
      return;
    }

    const fetchUsers = async () => {
      setUserLoading(true);
      try {
        const response = await apiGet('/users/admin/all');
        
        if (!response || !response.data) {
          throw new Error('사용자 목록을 불러올 수 없습니다.');
        }

        const userData = Array.isArray(response.data) ? response.data : [];
        if (userData.length === 0) {
          console.warn('사용자 목록이 비어있습니다.');
        }

        setUsers(userData);
      } catch (error) {
        console.error("사용자 목록 로드 실패:", error);
        setSnackbar({ 
          open: true, 
          message: error.message || '사용자 목록을 불러오는 데 실패했습니다.', 
          severity: 'error' 
        });
        setUsers([]);
      } finally {
        setUserLoading(false);
      }
    };

    const initializeData = async () => {
      await Promise.all([
        fetchUsers(),
        fetchRecentNotifications()
      ]).catch(error => {
        console.error("초기 데이터 로드 실패:", error);
      });
    };

    initializeData();
  }, [user]);

  const handleSnackbarClose = () => setSnackbar(prev => ({ ...prev, open: false }));

  const handleReset = () => {
    setRecipient('');
    setTitle('');
    setMessage('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      setSnackbar({ open: true, message: '제목과 내용을 모두 입력해야 합니다.', severity: 'warning' });
      return;
    }
    if (!recipient) {
      setConfirmDialogOpen(true);
    } else {
      sendNotification();
    }
  };

  const sendNotification = async () => {
    if (!user?.username) {
      setSnackbar({
        open: true,
        message: '관리자 권한이 필요합니다.',
        severity: 'error'
      });
      return;
    }

    if (!title.trim()) {
      setSnackbar({
        open: true,
        message: '제목을 입력해주세요.',
        severity: 'warning'
      });
      return;
    }

    if (!message.trim()) {
      setSnackbar({
        open: true,
        message: '내용을 입력해주세요.',
        severity: 'warning'
      });
      return;
    }

    setLoading(true);
    try {
      const payload = {
        username: recipient ? recipient : null,
        title: title.trim(),
        message: message.trim(),
        senderUsername: user.username
      };
      
      const response = await apiPost('/admin/notifications', payload);

      // apiRequest may return either { data: ... } or the created object directly.
      const created = response?.data || response;
      if (!created) {
        throw new Error('알림 발송에 실패했습니다.');
      }

      const target = created?.username || created?.user?.username || null;

      setSnackbar({
        open: true,
        message: target ? `사용자 ${target}에게 알림을 발송했습니다.` : '전체 공지를 발송했습니다.',
        severity: 'success'
      });
      
      handleReset();
      await fetchRecentNotifications(0);
    } catch (err) {
      console.error('알림 발송 실패', err);
      setSnackbar({
        open: true,
        message: err.response?.data?.message || '알림 발송 중 오류가 발생했습니다.',
        severity: 'error'
      });
    } finally {
      setLoading(false);
      setConfirmDialogOpen(false);
    }
  };

  const handleRowClick = (notif) => {
    setSelectedNotification(notif);
    setDetailDialogOpen(true);
  };

  const handleCloseDetail = () => setDetailDialogOpen(false);

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Campaign color="primary" sx={{ fontSize: 40, mr: 2 }} />
        <Typography variant="h4" component="h1" gutterBottom>공지 / 알림</Typography>
      </Box>

      {/* 발송 폼 */}
      <Paper
        component="form"
        onSubmit={handleSubmit}
        noValidate
        sx={{
          p: 3,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          transition: 'box-shadow 0.3s',
          '&:hover': { boxShadow: 6 }
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2 }}>
          <TextField
            label="대상 사용자 (사용자명 직접 입력, 비워두면 전체)"
            fullWidth
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            placeholder="예: johndoe"
            sx={{ flex: 1 }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Person />
                </InputAdornment>
              ),
              endAdornment: userLoading ? <CircularProgress color="inherit" size={20} /> : null,
            }}
          />
          <TextField
            label="제목"
            fullWidth
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Title />
                </InputAdornment>
              ),
            }}
            sx={{ flex: 1 }}
          />
        </Box>

        {!recipient && <Chip label="모든 사용자에게 발송됩니다." color="warning" size="small" />}

        <TextField
          label="내용"
          fullWidth
          required
          multiline
          minRows={8}
          value={message}
          onChange={(e) => setMessage(e.target.value.slice(0, MESSAGE_MAX_LENGTH))}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start" sx={{ alignItems: 'flex-start', mt: 1.5 }}>
                <Message />
              </InputAdornment>
            ),
          }}
          helperText={`${message.length} / ${MESSAGE_MAX_LENGTH}`}
          FormHelperTextProps={{ sx: { textAlign: 'right' } }}
        />

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
          <Button variant="outlined" startIcon={<Clear />} onClick={handleReset} disabled={loading}>초기화</Button>
          <Button
            type="submit"
            variant="contained"
            size="large"
            startIcon={loading ? <CircularProgress size={20} color="inherit" /> : <Send />}
            disabled={loading}
          >
            {loading ? '발송 중...' : (recipient ? '개별 발송' : '전체 발송')}
          </Button>
        </Box>
      </Paper>

      {/* 최근 발송 내역 */}
      <Paper sx={{ p: 3, mt: 4 }}>
        <Typography variant="h5" component="h2" gutterBottom>최근 발송 내역 (최대 50개)</Typography>

        {listLoading ? (
          <TableContainer>
            <Table stickyHeader size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ width: '20%' }}>대상</TableCell>
                  <TableCell sx={{ width: '50%' }}>제목</TableCell>
                  <TableCell sx={{ width: '30%' }}>발송일시</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {[...Array(5)].map((_, index) => (
                  <TableRow key={index}>
                    <TableCell><Skeleton variant="rectangular" width={70} height={22} /></TableCell>
                    <TableCell><Skeleton variant="text" sx={{ fontSize: '0.875rem' }} /></TableCell>
                    <TableCell><Skeleton variant="text" sx={{ fontSize: '0.875rem' }} /></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        ) : recentNotifications.length === 0 ? (
          <Box sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            p: 5,
            gap: 2,
            border: '1px dashed',
            borderColor: 'grey.300',
            borderRadius: 2,
            mt: 2
          }}>
            <Inbox sx={{ fontSize: 60, color: 'grey.400' }} />
            <Typography variant="h6" color="text.secondary">발송 내역이 없습니다</Typography>
            <Typography color="text.secondary" variant="body2">첫 번째 공지/알림을 발송해보세요.</Typography>
          </Box>
        ) : (
          <>
            <TableContainer>
              <Table stickyHeader size="small">
                <TableHead>
                  <TableRow>
                    <TableCell sx={{ width: '20%' }}>대상</TableCell>
                    <TableCell sx={{ width: '50%' }}>제목</TableCell>
                    <TableCell sx={{ width: '30%' }}>발송일시</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {recentNotifications.map((notif) => (
                    <TableRow
                      hover
                      key={notif.id}
                      onClick={() => handleRowClick(notif)}
                      sx={{ cursor: 'pointer' }}
                    >
                      <TableCell>
                        {notif.username ? (
                          <Chip label={notif.username} size="small" color="primary" variant="outlined" />
                        ) : (
                          <Chip label="전체" size="small" color="warning" />
                        )}
                      </TableCell>
                      <TableCell>{notif.title}</TableCell>
                      <TableCell>{new Date(notif.createdAt).toLocaleString('ko-KR')}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, p: 1 }}>
              <Pagination
                count={totalPages}
                page={page + 1}
                onChange={(e, value) => fetchRecentNotifications(value - 1)}
                color="primary"
              />
            </Box>
          </>
        )}
      </Paper>

      {/* 전체 발송 확인 다이얼로그 */}
      <Dialog open={confirmDialogOpen} onClose={() => setConfirmDialogOpen(false)}>
        <DialogTitle>전체 알림 발송 확인</DialogTitle>
        <DialogContent>
          <DialogContentText>
            <strong>모든 사용자</strong>에게 알림을 발송하시겠습니까? 이 작업은 되돌릴 수 없습니다.
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDialogOpen(false)}>취소</Button>
          <Button onClick={sendNotification} variant="contained" color="primary">발송</Button>
        </DialogActions>
      </Dialog>

      {/* 내용 상세 보기 다이얼로그 */}
      <Dialog open={detailDialogOpen} onClose={handleCloseDetail} maxWidth="sm" fullWidth>
        <DialogTitle>{selectedNotification?.title}</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ whiteSpace: 'pre-wrap', py: 2, minHeight: '20vh' }}>
            <Typography variant="body1">{selectedNotification?.message}</Typography>
          </Box>
          <Box sx={{
            display: 'flex',
            justifyContent: 'space-between',
            pt: 2,
            mt: 1,
            color: 'text.secondary',
            borderTop: '1px solid',
            borderColor: 'divider'
          }}>
            <Typography variant="caption">
              대상: {selectedNotification?.username ? (
                <Chip label={selectedNotification.username} size="small" color="primary" variant="outlined" sx={{ml: 1}} />
              ) : (
                <Chip label="전체" size="small" color="warning" sx={{ml: 1}} />
              )}
            </Typography>
            <Typography variant="caption">
              발송일시: {selectedNotification && new Date(selectedNotification.createdAt).toLocaleString('ko-KR')}
            </Typography>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDetail} color="primary">닫기</Button>
        </DialogActions>
      </Dialog>

      {/* 스낵바 */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbar.severity} sx={{ width: '100%' }}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default AdminNotifications;