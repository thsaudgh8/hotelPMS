// --- React 및 MUI(UI 라이브러리)에서 필요한 컴포넌트들을 가져옵니다 ---
import React, { useState, useEffect } from 'react';
import {
    Box, Container, Paper, Typography, TextField, Button, Grid, Alert, Divider,
    Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Tabs, Tab,
    InputAdornment, IconButton, CircularProgress, Snackbar, Skeleton, Avatar,
    Badge, 
    Fade,
    LinearProgress,
    Chip,
    List, ListItem, ListItemIcon, ListItemText,
    Pagination,
    Checkbox,
    FormControlLabel,
    Tooltip
} from '@mui/material';
// --- 아이콘들을 가져옵니다 ---
import {
    Person, Lock, Visibility, VisibilityOff, DeleteForever, EventNote,
    PersonOutline, 
    Email, 
    Phone, CalendarToday, Bed, CheckCircle, Cancel,
    Delete as DeleteIcon
} from '@mui/icons-material';
// --- React Router의 Link 컴포넌트를 가져옵니다 (페이지 이동용) ---
import { Link as RouterLink } from 'react-router-dom';
// --- 전역 로그인 정보(AuthContext)를 사용하기 위해 가져옵니다 ---
import { useAuth } from '../contexts/AuthContext';
// --- 백엔드 API 서비스(userService, reservationService)를 가져옵니다 ---
import { userService, reservationService } from '../services/hotelService';
// --- 예약 내역을 표시할 카드 컴포넌트를 가져옵니다 ---
import ReservationCard from '../components/ReservationCard';

/**
 * 탭(Tab) 클릭 시 내용을 부드럽게(Fade) 보여주기 위한 헬퍼 컴포넌트입니다.
 * @param {object} props - React props
 * @param {React.ReactNode} props.children - 탭 내부에 표시될 내용
 * @param {number} props.value - 현재 선택된 탭의 인덱스
 * @param {number} props.index - 이 탭 패널의 인덱스
 */
function TabPanel({ children, value, index, ...other }) {
    return (
        // role="tabpanel" : 접근성을 위한 역할 지정
        // hidden={value !== index} : 현재 선택된 탭(value)이 이 패널의 인덱스(index)와 다르면 숨김
        <div role="tabpanel" hidden={value !== index} id={`tabpanel-${index}`} aria-labelledby={`tab-${index}`} {...other}>
            {/* value와 index가 같을 때만 (즉, 이 탭이 선택되었을 때만) 내용을 보여줌 */}
            {value === index && (
                // Fade 효과를 적용하여 0.5초(500ms) 동안 부드럽게 나타남
                <Fade in={value === index} timeout={500}>
                    {/* p: 2는 (padding: 16px)와 같음. 탭 내용물에 여백을 줌. */}
                    <Box sx={{ p: 2 }}>{children}</Box>
                </Fade>
            )}
        </div>
    );
}

// 마이페이지 전체를 담당하는 메인 컴포넌트
const MyPage = () => {
    // --- 1. State (컴포넌트가 기억해야 할 값들) ---

    // useAuth() 훅을 사용하여 전역 Context에서 'user'(로그인한 사용자 정보)와 'logout' 함수를 가져옴
    const { user, logout } = useAuth(); 
    // 현재 선택된 탭의 인덱스(번호)를 기억. 기본값 0 (첫 번째 탭)
    const [tabValue, setTabValue] = useState(0); 
    // 프로필 수정, 비밀번호 변경 등 API 호출 시 로딩 상태를 기억 (true: 로딩 중)
    const [loading, setLoading] = useState(false); 
    // 화면 하단에 알림 메시지(스낵바)를 표시하기 위한 상태
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'info' }); 

    // --- 프로필 수정 탭 관련 state ---
    // 프로필 폼(이름, 이메일, 전화번호)의 입력값을 기억
    const [profileData, setProfileData] = useState({ name: '', email: '', phone: '' }); 
    // 프로필 폼의 유효성 검사 에러 메시지를 기억
    const [profileErrors, setProfileErrors] = useState({}); 

    // --- 비밀번호 변경 탭 관련 state ---
    // 비밀번호 폼(현재, 새, 확인)의 입력값을 기억
    const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' }); 
    // 비밀번호 폼의 유효성 검사 에러 메시지를 기억
    const [passwordErrors, setPasswordErrors] = useState({}); 
    // 비밀번호 필드의 '보이기/숨기기' (눈 아이콘) 상태를 기억
    const [showPasswords, setShowPasswords] = useState({ current: false, new: false, confirm: false }); 

    // --- 회원 탈퇴 탭 관련 state ---
    // '회원 탈퇴 확인' 팝업(Dialog)이 열려있는지 기억
    const [deleteDialog, setDeleteDialog] = useState(false); 
    // 탈퇴 확인 팝업에서 입력한 비밀번호를 기억
    const [deletePassword, setDeletePassword] = useState(''); 
    // 탈퇴 시 비밀번호가 틀렸을 때 에러 메시지를 기억
    const [deleteError, setDeleteError] = useState(''); 

    // --- 예약 정보 섹션 관련 state ---
    // 백엔드에서 불러온 '나의 예약 목록' 배열을 기억
    const [reservations, setReservations] = useState([]); 
    // 예약 목록을 불러오는 중인지 로딩 상태를 기억
    const [reservationsLoading, setReservationsLoading] = useState(true); 

    // --- 관리자 경고 탭 관련 state ---
    const [warnings, setWarnings] = useState([]); // 현재 페이지의 경고 목록 배열
    const [warningsPage, setWarningsPage] = useState(0); // 현재 보고 있는 경고 페이지 번호 (0부터 시작)
    const [warningsSize] = useState(5); // 한 페이지에 보여줄 경고 개수 (5개)
    const [warningsTotalPages, setWarningsTotalPages] = useState(0); // 전체 경고 페이지 수
    const [warningsTotalCount, setWarningsTotalCount] = useState(0); // (배지용) 전체 경고 개수
    const [warningsLoading, setWarningsLoading] = useState(false); // 경고 목록 로딩 상태
    const [selectedWarnings, setSelectedWarnings] = useState([]); // (체크박스) 선택된 경고 ID 목록

    // --- 공지/알림 탭 관련 state ---
    const [notifications, setNotifications] = useState([]); // 현재 페이지의 알림 목록 배열
    const [notificationsPage, setNotificationsPage] = useState(0); // 현재 보고 있는 알림 페이지 번호
    const [notificationsSize] = useState(5); // 한 페이지에 보여줄 알림 개수 (5개)
    const [notificationsTotalPages, setNotificationsTotalPages] = useState(0); // 전체 알림 페이지 수
    const [notificationsTotalUnreadCount, setNotificationsTotalUnreadCount] = useState(0); // (배지용) '읽지 않은' 알림의 총 개수
    const [notificationsLoading, setNotificationsLoading] = useState(false); // 알림 목록 로딩 상태
    const [markingAll, setMarkingAll] = useState(false); // '모두 읽음' API 호출 중인지 기억
    const [selectedNotifications, setSelectedNotifications] = useState([]); // (체크박스) 선택된 알림 ID 목록

    // --- 삭제/숨김 확인 팝업(Dialog) 관련 state ---
    const [deleteConfirmDialog, setDeleteConfirmDialog] = useState({
        open: false, // 팝업이 열려있는지
        type: '', // 'warning'인지 'notification'인지
        mode: '', // 'single'(한 개)인지 'bulk'(여러 개)인지
        id: null, // 한 개 삭제 시 ID
        ids: []  // 여러 개 삭제 시 ID 배열
    });

    // --- 예약 상세 팝업(Dialog) 관련 state ---
    const [detailModalOpen, setDetailModalOpen] = useState(false); // 상세 팝업이 열려있는지
    const [selectedReservation, setSelectedReservation] = useState(null); // 사용자가 클릭한 예약 정보

    // --- 2. useEffect (특정 값(deps)이 바뀔 때마다 실행되는 코드) ---

    // 컴포넌트가 처음 화면에 그려질 때(mount) 딱 한 번만 실행됨 (의존성 배열 '[]'이 비어있으므로)
    useEffect(() => {
        loadUserProfile(); // 프로필 정보 불러오기
        loadUserReservations(); // 예약 목록 불러오기
    }, []); 

    // 'user?.username' 값이 바뀔 때마다 (즉, 로그인 되거나 로그아웃 될 때마다) 실행됨
    useEffect(() => {
        if (user?.username) { // user.username 값이 있으면 (로그인 했으면)
            console.log("[MyPage] User context updated, loading warnings and notifications for:", user.username);
            loadUserWarnings(0); // 경고 목록 0페이지부터 불러오기
            loadUserNotifications(0); // 알림 목록 0페이지부터 불러오기
        } else { // user.username 값이 없으면 (로그아웃 했으면)
            console.log("[MyPage] User context not available yet or user logged out.");
            // 모든 관련 state를 초기값(빈 배열, 0)으로 되돌림
            setWarnings([]);
            setNotifications([]);
            setWarningsTotalPages(0);
            setNotificationsTotalPages(0);
            setWarningsPage(0);
            setNotificationsPage(0);
            setWarningsTotalCount(0); 
            setNotificationsTotalUnreadCount(0); 
        }
    }, [user?.username]); // 'user?.username'을 감시

    // --- 3. Functions (API 호출 및 이벤트 핸들러) ---

    /**
     * (async) 백엔드 API를 호출하여 '관리자 경고' 목록을 가져오는 함수
     * @param {number} [page=0] - 불러올 페이지 번호 (기본값 0)
     */
    const loadUserWarnings = async (page = 0) => {
        if (!user?.username) {
            console.warn("[MyPage] loadUserWarnings skipped: username not available.");
            return null; // 사용자가 없으면 실행 중지
        }
        setWarningsLoading(true); // 로딩 시작
        try {
            console.log(`[MyPage] Loading warnings for ${user.username}, page: ${page}`);
            // userService를 통해 API 호출 (page, size, username 등 파라미터 전달)
            const res = await userService.getWarningsPaged({ page, size: warningsSize, username: user.username, searchTerm: '' });
            const data = res?.data ?? res; // 응답 데이터 (Page 객체)

            // 백엔드가 Page 객체 형식으로 데이터를 잘 보냈는지 확인
            if (data && typeof data.content !== 'undefined' && typeof data.number !== 'undefined') {
                setWarnings(data.content || []); // 현재 페이지 목록 state 업데이트
                setWarningsTotalPages(data.totalPages || 0); // 전체 페이지 수 state 업데이트
                setWarningsPage(data.number); // 현재 페이지 번호 state 업데이트
                setWarningsTotalCount(data.totalElements || 0); // '총 개수' (배지용) state 업데이트
                console.log('[MyPage] Loaded warnings - Page:', data.number, 'Total Pages:', data.totalPages, 'Total Count:', data.totalElements);
                return data; // 다른 함수(ex: handleDeleteConfirm)에서 사용할 수 있도록 데이터 반환
            } else {
                // 예외 상황 처리 (Page 객체가 아닐 경우)
                console.warn('[MyPage] Received unexpected warning data format:', data);
                const content = Array.isArray(data) ? data : [];
                setWarnings(content);
                setWarningsTotalPages(content.length > 0 ? 1 : 0); 
                setWarningsPage(0); 
                setWarningsTotalCount(content.length); 
                return { content: content, totalPages: content.length > 0 ? 1 : 0, number: 0 };
            }
        } catch (error) {
            // API 호출 실패 시
            console.error('[MyPage] 경고 로드 실패:', error);
            setSnackbar({ open: true, message: '경고 목록을 불러오는 중 오류가 발생했습니다.', severity: 'error' });
            setWarnings([]); // 목록 비우기
            setWarningsTotalPages(0);
            setWarningsPage(0);
            setWarningsTotalCount(0); 
            return null; 
        } finally {
            // 성공하든 실패하든 항상 실행
            setWarningsLoading(false); // 로딩 종료
        }
    };

    /**
     * (async) 백엔드 API를 호출하여 '공지/알림' 목록을 가져오는 함수
     * @param {number} [page=0] - 불러올 페이지 번호 (기본값 0)
     */
    const loadUserNotifications = async (page = 0) => {
        if (!user?.username) {
            console.warn("[MyPage] loadUserNotifications skipped: username not available.");
            return null;
        }
        setNotificationsLoading(true); // 로딩 시작
        try {
            console.log(`[MyPage] Loading notifications for ${user.username}, page: ${page}`);
            // userService를 통해 API 호출
            const res = await userService.getNotificationsPaged({ page, size: notificationsSize, username: user.username, searchTerm: '' });
            
            // 백엔드 응답은 { notificationPage: Page, totalUnreadCount: long } 구조임
            const data = res?.data ?? res; 

            // 백엔드가 수정한 DTO 형식(data.notificationPage)으로 잘 보냈는지 확인
            if (data && data.notificationPage && typeof data.notificationPage.content !== 'undefined' && typeof data.notificationPage.number !== 'undefined') {
                
                const pageData = data.notificationPage; // 실제 Page 객체
                
                // 백엔드 DTO의 'isRead' 또는 'read' 필드를 프론트엔트의 'isRead'로 통일
                const normalized = (pageData.content || []).map(n => ({ ...n, isRead: n.isRead ?? n.read ?? false }));
                
                setNotifications(normalized); // 현재 페이지 목록 state 업데이트
                setNotificationsTotalPages(pageData.totalPages || 0); // 전체 페이지 수 state 업데이트
                setNotificationsPage(pageData.number); // 현재 페이지 번호 state 업데이트
                setNotificationsTotalUnreadCount(data.totalUnreadCount || 0); // '총 읽지 않은 개수' (배지용) state 업데이트

                console.log('[MyPage] Loaded notifications - Page:', pageData.number, 'Total Pages:', pageData.totalPages, 'Total Unread:', data.totalUnreadCount);
                
                return data.notificationPage; // 페이지 이동 로직을 위해 Page 객체 반환
            
            } else {
                // 예외 상황 처리 (백엔드가 아직 수정 전이거나, 응답이 예상과 다를 때)
                console.warn('[MyPage] Received unexpected notification data format (or old format):', data);
                const content = Array.isArray(data) ? data : (Array.isArray(data?.content) ? data.content : []);
                const normalized = content.map(n => ({ ...n, isRead: n.isRead ?? n.read ?? false }));
                setNotifications(normalized);
                setNotificationsTotalPages(data?.totalPages || (content.length > 0 ? 1 : 0));
                setNotificationsPage(data?.number || 0);
                // '총 개수'를 모르므로, 어쩔 수 없이 현재 페이지의 읽지 않은 개수만 계산
                setNotificationsTotalUnreadCount(normalized.filter(n => !n.isRead).length); 
                return data?.notificationPage || null; 
            }
        } catch (err) {
            // API 호출 실패 시
            console.error('[MyPage] 알림 로드 실패', err);
            setSnackbar({ open: true, message: '알림 목록 로딩 중 오류 발생', severity: 'error' });
            setNotifications([]); 
            setNotificationsTotalPages(0);
            setNotificationsPage(0);
            setNotificationsTotalUnreadCount(0); 
            return null;
        } finally {
            setNotificationsLoading(false); // 로딩 종료
        }
    };


    /** (async) '예약 내역' 목록을 불러오는 함수 */
    const loadUserReservations = async () => {
        try {
            setReservationsLoading(true);
            const response = await reservationService.getMyReservations();
            const reservationList = Array.isArray(response?.data) ? response.data : (Array.isArray(response) ? response : []);
            
            // 프론트엔드(브라우저)에서 직접 예약 목록을 정렬 (id, createdAt, checkInDate 순서로)
            const sortedReservations = [...reservationList].sort((a, b) => {
                // ... (정렬 로직) ...
                if (a.id && b.id) {
                    const aNum = parseInt(String(a.id).replace(/\D/g, ''), 10);
                    const bNum = parseInt(String(b.id).replace(/\D/g, ''), 10);
                    if (!isNaN(aNum) && !isNaN(bNum) && aNum !== bNum) return bNum - aNum;
                }
                if (a.createdAt && b.createdAt) {
                    const dateA = new Date(a.createdAt);
                    const dateB = new Date(b.createdAt);
                    if (dateB.getTime() !== dateA.getTime()) return dateB.getTime() - dateA.getTime(); 
                }
                if (a.checkInDate && b.checkInDate) {
                    const dateA = new Date(a.checkInDate);
                    const dateB = new Date(b.checkInDate);
                    if (dateB.getTime() !== dateA.getTime()) return dateB.getTime() - dateA.getTime(); 
                }
                return 0;
            });
            setReservations(sortedReservations); // 정렬된 목록을 state에 저장
        } catch (error) {
            console.error('[MyPage] 예약 정보 로드 실패:', error);
            setSnackbar({ open: true, message: error.response?.data?.message || '예약 정보를 불러오는데 실패했습니다.', severity: 'error' });
            setReservations([]);
        } finally {
            setReservationsLoading(false);
        }
    };

    /** (async) '프로필 수정' 탭의 폼에 표시할 사용자 정보를 불러오는 함수 */
    const loadUserProfile = async () => {
        try {
            setLoading(true);
            const response = await userService.getProfile();
            const userData = response?.data;
            if (userData) {
                // 폼 state에 기본값(이름, 이메일, 전화번호) 설정
                setProfileData({ name: userData.name || '', email: userData.email || '', phone: userData.phone || '' });
            } else {
                console.warn('[MyPage] User profile data not found in response:', response);
                setProfileData({ name: '', email: '', phone: '' });
                setSnackbar({ open: true, message: '프로필 정보를 가져올 수 없습니다.', severity: 'warning' });
            }
        } catch (error) {
            console.error('[MyPage] 프로필 로드 실패:', error);
            setSnackbar({ open: true, message: error.response?.data?.message || '프로필 정보를 불러오는데 실패했습니다.', severity: 'error' });
            setProfileData({ name: '', email: '', phone: '' });
        } finally {
            setLoading(false);
        }
    };


    /** ISO 날짜 문자열(예: "2025-10-30T...")을 "방금 전", "5분 전" 등으로 바꿔주는 함수 */
    const formatTimestamp = (iso) => {
        if (!iso) return '';
        try {
            const date = new Date(iso);
            if (isNaN(date.getTime())) return '';
            const diff = Date.now() - date.getTime(); // 현재 시간과의 차이 (ms)
            const seconds = Math.floor(diff / 1000);
            if (seconds < 60) return '방금 전';
            const minutes = Math.floor(seconds / 60);
            if (minutes < 60) return `${minutes}분 전`;
            const hours = Math.floor(minutes / 60);
            if (hours < 24) return `${hours}시간 전`;
            const days = Math.floor(hours / 24);
            if (days < 7) return `${days}일 전`;
            // 7일이 넘으면 전체 날짜/시간 표시
            return date.toLocaleString('ko-KR', { year: 'numeric', month: 'short', day: 'numeric', hour: 'numeric', minute: 'numeric', hour12: false });
        } catch (e) {
            console.error("Error formatting timestamp:", iso, e);
            return iso; // 에러 시 원본 반환
        }
    };

    /** (async) '모든 알림 읽음' 버튼 클릭 시 실행되는 함수 */
    const handleMarkAllRead = async () => {
        if (!user?.username) return;
        
        // '총 읽지 않은 개수' state를 기준으로 판단
        if (notificationsTotalUnreadCount === 0) {
            setSnackbar({ open: true, message: '읽지 않은 알림이 없습니다.', severity: 'info' });
            return;
        }
        
        setMarkingAll(true); // '모두 읽음' API 호출 중...
        
        // '낙관적 업데이트' (Optimistic Update)
        // API 호출 성공을 가정하고 UI를 먼저 변경 (빠른 반응속도)
        const originalNotifications = JSON.parse(JSON.stringify(notifications)); // 롤백 대비 원본 저장
        const originalUnreadCount = notificationsTotalUnreadCount; // 롤백 대비 원본 저장
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true }))); // 현재 목록을 모두 '읽음'으로
        setNotificationsTotalUnreadCount(0); // 총 개수를 0으로

        try {
            // 백엔드 API 호출
            await userService.markAllNotificationsRead({ username: user.username });
            setSnackbar({ open: true, message: '모든 알림을 읽음 처리했습니다.', severity: 'success' });
            // 서버와 상태 동기화 (필수)
            loadUserNotifications(notificationsPage); 
        } catch (err) {
            // API 호출 실패 시
            console.error('[MyPage] 모두 읽음 처리 실패:', err);
            // '롤백' (UI를 API 호출 전 상태로 되돌림)
            setNotifications(originalNotifications);
            setNotificationsTotalUnreadCount(originalUnreadCount);
            setSnackbar({ open: true, message: err.response?.data?.message || '모든 알림 읽음 처리에 실패했습니다.', severity: 'error' });
        } finally {
            setMarkingAll(false); // '모두 읽음' API 호출 종료
        }
    };

    /** (async) 특정 알림을 '읽음'으로 처리하는 함수 (주로 목록 클릭 시) */
    const handleMarkNotificationRead = async (notificationId) => {
        if (!user?.username) return;
        const targetNotification = notifications.find(n => n.id === notificationId);
        // 대상이 없거나 이미 읽었으면 중지
        if (!targetNotification || targetNotification.isRead) return;

        // 낙관적 업데이트
        const originalNotifications = JSON.parse(JSON.stringify(notifications)); // 롤백 대비
        setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, isRead: true } : n));
        setNotificationsTotalUnreadCount(prev => Math.max(0, prev - 1)); // 총 개수 1 감소

        try {
            // 백엔드 API 호출
            await userService.markNotificationRead({ username: user.username, notificationId });
        } catch (err) {
            // 실패 시 롤백
            console.error(`[MyPage] 알림 ${notificationId} 읽음 처리 실패:`, err);
            setNotifications(originalNotifications);
            setNotificationsTotalUnreadCount(prev => prev + 1); // 총 개수 1 복구
            setSnackbar({ open: true, message: err.response?.data?.message || '알림 읽음 처리에 실패했습니다.', severity: 'error' });
        }
    };

    /** (async) 삭제/숨김 확인 팝업에서 '확인' 버튼 클릭 시 실행 */
    const handleDeleteConfirm = async () => {
        // 팝업 state에 저장된 type, mode, id/ids를 가져옴
        const { type, mode, id, ids } = deleteConfirmDialog;
        const currentPage = type === 'warning' ? warningsPage : notificationsPage;
        let actionDescription = `${mode === 'bulk' ? '일괄 ' : ''}${type === 'warning' ? '경고 삭제' : '알림 처리'}`;

        console.log(`[MyPage] Confirming ${actionDescription} for IDs: ${mode === 'single' ? id : ids.join(', ')}`);

        try {
            let loadFunction; // (loadUserWarnings 또는 loadUserNotifications)
            let setSelectedItems; // (setSelectedWarnings 또는 setSelectedNotifications)
            let apiCall; // (호출할 API 함수)

            // type에 따라 적절한 함수와 state 설정
            if (type === 'warning') {
                loadFunction = loadUserWarnings;
                setSelectedItems = setSelectedWarnings;
                apiCall = (mode === 'single')
                    ? () => userService.deleteWarning({ username: user.username, warningId: id })
                    : () => userService.bulkDeleteWarnings({ username: user.username, ids });
            } else { // notification
                loadFunction = loadUserNotifications;
                setSelectedItems = setSelectedNotifications;
                apiCall = (mode === 'single')
                    ? () => userService.deleteNotification({ username: user.username, notificationId: id }) 
                    : () => userService.bulkDeleteNotifications({ username: user.username, ids }); 
            }

            if (!apiCall) throw new Error("Invalid delete/dismiss mode or type");

            await apiCall(); // 실제 API 호출
            console.log(`[MyPage] ${actionDescription} API call successful.`);

            if (mode === 'bulk') setSelectedItems([]); // '여러 개' 삭제였으면 체크박스 선택 해제

            // --- 페이지 새로고침 및 조정 로직 ---
            console.log(`[MyPage] Attempting to reload ${type}s on page ${currentPage} after action.`);
            // 현재 페이지를 다시 로드
            const reloadedData = await loadFunction(currentPage);
            
            // 만약 현재 페이지의 마지막 항목을 삭제해서 페이지가 비어버렸고, 0페이지가 아니라면
            if (reloadedData && reloadedData.content.length === 0 && reloadedData.number > 0) {
                const previousPage = reloadedData.number - 1;
                console.log(`[MyPage] Current page ${reloadedData.number} is empty, loading previous page ${previousPage}.`);
                await loadFunction(previousPage); // 한 페이지 앞으로 이동
            } else if (reloadedData) {
                console.log(`[MyPage] Page ${reloadedData.number} loaded with ${reloadedData.content.length} items. No page change needed.`);
            } else {
                console.warn('[MyPage] Failed to reload data after action or data was null. Reloading page 0.');
                await loadFunction(0); // 혹시 모르니 0페이지 로드
            }

            setSnackbar({
                open: true,
                message: `${mode === 'bulk' ? '선택한 ' : ''}${type === 'warning' ? '경고' : '알림'}가 처리되었습니다.`,
                severity: 'success'
            });

        } catch (error) {
            console.error(`[MyPage] ${actionDescription} 실패:`, error);
            const errorMsg = error.response?.data?.error || error.response?.data?.message || `${type === 'warning' ? '경고' : '알림'} 처리에 실패했습니다.`;
            if (error.response?.status === 403) {
                setSnackbar({ open: true, message: '해당 작업을 수행할 권한이 없습니다.', severity: 'error' });
            } else {
                setSnackbar({ open: true, message: errorMsg, severity: 'error' });
            }
            // 실패 시에도 목록을 다시 불러와서 서버와 상태를 맞춤
            const reloadFunc = type === 'warning' ? loadUserWarnings : loadUserNotifications;
            await reloadFunc(currentPage);
        } finally {
            // 팝업 닫기 및 초기화
            setDeleteConfirmDialog({ open: false, type: '', mode: '', id: null, ids: [] });
        }
    };


    // --- 팝업/선택 관련 핸들러들 ---

    /** (경고) 휴지통 아이콘 클릭 시 -> 삭제 확인 팝업 열기 (single 모드) */
    const handleDeleteWarning = (warningId) => { setDeleteConfirmDialog({ open: true, type: 'warning', mode: 'single', id: warningId, ids: [] }); };
    /** (알림) X 아이콘 클릭 시 -> 삭제 확인 팝업 열기 (single 모드) */
    const handleDeleteNotification = (notificationId) => { setDeleteConfirmDialog({ open: true, type: 'notification', mode: 'single', id: notificationId, ids: [] }); };
    /** (경고) '선택 삭제' 버튼 클릭 시 -> 삭제 확인 팝업 열기 (bulk 모드) */
    const handleBulkDeleteWarnings = () => {
        if (selectedWarnings.length === 0) { setSnackbar({ open: true, message: '처리할 경고를 선택해주세요.', severity: 'warning' }); return; }
        console.log("[MyPage] Requesting bulk delete for warning IDs:", selectedWarnings);
        setDeleteConfirmDialog({ open: true, type: 'warning', mode: 'bulk', id: null, ids: selectedWarnings });
    };
    /** (알림) '전체 삭제' 버튼 클릭 시 -> 삭제 확인 팝업 열기 (bulk 모드) */
    const handleBulkDeleteNotifications = () => { 
        if (selectedNotifications.length === 0) { setSnackbar({ open: true, message: '처리할 알림을 선택해주세요.', severity: 'warning' }); return; }
        console.log("[MyPage] Requesting bulk dismiss/delete for notification IDs:", selectedNotifications);
        setDeleteConfirmDialog({ open: true, type: 'notification', mode: 'bulk', id: null, ids: selectedNotifications });
    };
    /** (경고) 목록 아이템 클릭 시 (선택/해제) */
    const handleWarningSelection = (warningId) => { setSelectedWarnings(prev => prev.includes(warningId) ? prev.filter(id => id !== warningId) : [...prev, warningId]); };
    /** (알림) 목록 아이템 클릭 시 (선택/해제) */
    const handleNotificationSelection = (notificationId) => { setSelectedNotifications(prev => prev.includes(notificationId) ? prev.filter(id => id !== notificationId) : [...prev, notificationId]); }; 
    /** (경고) '모두 선택' 체크박스 클릭 시 */
    const handleSelectAllWarnings = (event) => { setSelectedWarnings(event.target.checked ? warnings.map(w => w.id) : []); };
    /** (알림) '모두 선택' 체크박스 클릭 시 */
    const handleSelectAllNotifications = (event) => { setSelectedNotifications(event.target.checked ? notifications.map(n => n.id) : []); }; 


    // --- 기타 UI 핸들러들 ---

    /** 스낵바(알림) 닫기 */
    const handleSnackbarClose = (event, reason) => { if (reason === 'clickaway') return; setSnackbar(prev => ({ ...prev, open: false })); };
    /** 탭(프로필, 비번 등) 변경 시 */
    const handleTabChange = (event, newValue) => setTabValue(newValue);
    /** 프로필 폼 입력 시 state 변경 */
    const handleProfileChange = (e) => {
        const { name, value } = e.target;
        setProfileData(prev => ({ ...prev, [name]: value }));
        if (profileErrors[name]) setProfileErrors(prev => ({ ...prev, [name]: '' }));
    };
    /** 비밀번호 폼 입력 시 state 변경 */
    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));
        if (passwordErrors[name]) setPasswordErrors(prev => ({ ...prev, [name]: '' }));
    };
    /** (async) '프로필 저장' 버튼 클릭 시 */
    const handleProfileSubmit = async (e) => {
        e.preventDefault(); // 폼 기본 동작(새로고침) 방지
        // 유효성 검사
        const errors = {};
        if (!profileData.name.trim()) errors.name = '이름은 필수입니다.';
        if (!profileData.email.trim()) errors.email = '이메일은 필수입니다.';
        else if (!/\S+@\S+\.\S+/.test(profileData.email)) errors.email = '유효한 이메일 형식이어야 합니다.';
        if (Object.keys(errors).length > 0) {
            setProfileErrors(errors); // 에러 state 설정
            return;
        }
        setProfileErrors({}); // 에러 없음
        setLoading(true); // 로딩 시작
        try {
            await userService.updateProfile(profileData); // API 호출
            setSnackbar({ open: true, message: '프로필이 성공적으로 수정되었습니다.', severity: 'success' });
        } catch (error) {
            console.error('[MyPage] 프로필 수정 실패:', error);
            const message = error.response?.data?.message || error.response?.data?.error || '프로필 수정 중 오류가 발생했습니다.';
            setSnackbar({ open: true, message: message, severity: 'error' });
            if (error.response?.data?.field) { // 백엔드가 특정 필드 에러를 줬다면
                setProfileErrors(prev => ({ ...prev, [error.response.data.field]: error.response.data.message }));
            }
        } finally {
            setLoading(false); // 로딩 종료
        }
    };
    /** (async) '비밀번호 변경' 버튼 클릭 시 */
    const handlePasswordSubmit = async (e) => {
        e.preventDefault(); // 폼 새로고침 방지
        // 유효성 검사
        const errors = {};
        if (!passwordData.currentPassword) errors.currentPassword = '현재 비밀번호를 입력해주세요.';
        if (!passwordData.newPassword) errors.newPassword = '새 비밀번호를 입력해주세요.';
        else if (passwordData.newPassword.length < 8) errors.newPassword = '새 비밀번호는 8자 이상이어야 합니다.';
        if (!passwordData.confirmPassword) errors.confirmPassword = '새 비밀번호 확인을 입력해주세요.';
        else if (passwordData.newPassword && passwordData.newPassword !== passwordData.confirmPassword) {
            errors.confirmPassword = '새 비밀번호와 확인 비밀번호가 일치하지 않습니다.';
        }
        if (Object.keys(errors).length > 0) { setPasswordErrors(errors); return; }
        setPasswordErrors({});
        setLoading(true); // 로딩 시작
        try {
            await userService.changePassword(passwordData); // API 호출
            setSnackbar({ open: true, message: '비밀번호가 성공적으로 변경되었습니다.', severity: 'success' });
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' }); // 폼 초기화
            setShowPasswords({ current: false, new: false, confirm: false }); // '숨기기'로 초기화
        } catch (error) {
            console.error('[MyPage] 비밀번호 변경 실패:', error);
            const message = error.response?.data?.message || error.response?.data?.error || '비밀번호 변경 중 오류가 발생했습니다.';
            setSnackbar({ open: true, message: message, severity: 'error' });
            // '현재 비밀번호'가 틀렸다는 에러인 경우
            if (error.response?.data?.field === 'currentPassword' || message.includes('현재 비밀번호')) {
                setPasswordErrors(prev => ({ ...prev, currentPassword: message }));
            }
        } finally { setLoading(false); }
    };
    /** (async) '회원 탈퇴' 팝업에서 '탈퇴 진행' 버튼 클릭 시 */
    const handleDeleteAccount = async (e) => {
        if (e && e.preventDefault) e.preventDefault();
        if (!deletePassword.trim()) { setDeleteError('비밀번호를 입력해주세요.'); return; }
        setDeleteError('');
        setLoading(true);
        try {
            await userService.deleteAccount({ password: deletePassword }); // API 호출
            setDeleteDialog(false); // 팝업 닫기
            setSnackbar({ open: true, message: '회원 탈퇴 요청이 완료되었습니다. 3초 후 로그아웃됩니다.', severity: 'success' });
            setTimeout(logout, 3000); // 3초 후 로그아웃 함수 실행
        } catch (error) {
            console.error('[MyPage] 회원 탈퇴 실패:', error);
            // 비밀번호가 틀렸을 경우 (401, 403 에러 등)
            const message = (error.response?.status === 401 || error.response?.status === 403 || error.response?.data?.message?.includes('비밀번호'))
                ? '비밀번호가 일치하지 않습니다.'
                : (error.response?.data?.message || '회원 탈퇴 처리 중 오류가 발생했습니다.');
            setDeleteError(message); // 에러 메시지 표시
        } finally { setLoading(false); }
    };
    /** (async) '탈퇴 신청 취소하기' 버튼 클릭 시 */
    const handleCancelWithdrawal = async () => {
        if (!user?.username) return;
        setLoading(true);
        try {
            await userService.cancelAccountDeletion({ username: user.username }); // API 호출
            setSnackbar({ open: true, message: '탈퇴 신청이 성공적으로 취소되었습니다. 페이지를 새로고침합니다.', severity: 'success' });
            setTimeout(() => window.location.reload(), 2000); // 2초 후 페이지 새로고침
        } catch (error) {
            console.error('[MyPage] 탈퇴 취소 실패:', error);
            setSnackbar({ open: true, message: error.response?.data?.message || '탈퇴 신청 취소 중 오류가 발생했습니다.', severity: 'error' });
        } finally { setLoading(false); }
    };
    /** 비밀번호 '보이기/숨기기' 아이콘 클릭 시 */
    const togglePasswordVisibility = (field) => setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
    /** 새 비밀번호의 강도(0~4)를 계산하는 함수 */
    const getPasswordStrength = (pw) => {
        let score = 0;
        if (!pw) return 0;
        if (pw.length >= 8) score++; // 8자 이상
        if (/[A-Z]/.test(pw)) score++; // 대문자
        if (/[0-9]/.test(pw)) score++; // 숫자
        if (/[^A-Za-z0-9]/.test(pw)) score++; // 특수문자
        return Math.min(score, 4);
    };
    // 비밀번호 강도 계산 (0~4)
    const passwordStrength = getPasswordStrength(passwordData.newPassword);
    // 강도에 따른 색상 (error, warning, info, success)
    const passwordStrengthColor = ['error', 'warning', 'info', 'success'][passwordStrength - 1] || 'error';
    // 강도에 따른 텍스트
    const passwordStrengthText = ['매우 약함', '약함', '보통', '강함'][passwordStrength - 1] || '';


    // --- 예약 상세 팝업 핸들러 ---
    /** '상세 정보' 버튼 클릭 시 */
    const handleOpenDetails = (reservation) => { setSelectedReservation(reservation); setDetailModalOpen(true); };
    /** '닫기' 버튼 또는 팝업 바깥 클릭 시 */
    const handleCloseDetails = () => { setDetailModalOpen(false); };


    // --- 4. JSX (화면 렌더링) ---

    // 맨 처음 프로필/예약목록 로딩 중일 때 '스켈레톤(뼈대) UI'를 보여줌
    if (loading || reservationsLoading) {
        return (
            <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
                {/* 스켈레톤 UI */}
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                    <Skeleton variant="circular" width={60} height={60} sx={{ mr: 2 }} />
                    <Box> <Skeleton variant="text" width={150} height={40} /> <Skeleton variant="text" width={200} /> </Box>
                </Box>
                <Paper sx={{ width: '100%', mb: 3 }}>
                    <Skeleton variant="rectangular" height={48} />
                    <Box sx={{ p: 3 }}> <Grid container spacing={2}> <Grid item xs={12}><Skeleton variant="rounded" height={60} /></Grid> <Grid item xs={12}><Skeleton variant="rounded" height={60} /></Grid> <Grid item xs={12} sm={6}><Skeleton variant="rounded" height={40} /></Grid> <Grid item xs={12} sm={6}><Skeleton variant="rounded" height={40} /></Grid> </Grid> </Box>
                </Paper>
                <Paper sx={{ width: '100%', p: 3 }}>
                    <Skeleton variant="text" width="40%" height={30} sx={{ mb: 2 }} />
                    <Skeleton variant="rounded" height={100} sx={{ mb: 2 }} />
                    <Skeleton variant="rounded" height={100} />
                </Paper>
            </Container>
        );
    }

    // 탭 배지에 표시할 내용 계산 (10 이상이면 "10+", 아니면 숫자 그대로)
    const warningBadgeContent = warningsTotalCount >= 10 ? "10+" : warningsTotalCount;
    const noticeBadgeContent = notificationsTotalUnreadCount >= 10 ? "10+" : notificationsTotalUnreadCount;


    // 로딩이 끝나면 실제 페이지 내용 렌더링
    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            {/* 상단 프로필 (아바타, 환영 메시지) */}
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                <Avatar sx={{ mr: 2, bgcolor: 'primary.main', width: 60, height: 60, fontSize: '1.75rem' }}>
                    {/* 프로필 이름이 있으면 첫 글자, 없으면 사람 아이콘 */}
                    {profileData.name ? profileData.name.charAt(0).toUpperCase() : <Person />}
                </Avatar>
                <div>
                    <Typography variant="h4" component="h1">마이페이지</Typography>
                    <Typography variant="body1" color="text.secondary">환영합니다, {profileData.name || user?.username || '사용자'}님!</Typography>
                </div>
            </Box>


            {/* --- 사용자 정보 관리 탭 (메인 컨텐츠) --- */}
            <Paper sx={{ width: '100%', mb: 3, transition: 'box-shadow 0.3s', '&:hover': { boxShadow: 4 } }}>
                {/* 탭 메뉴 (가로) */}
                <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                    <Tabs
                        value={tabValue} // 현재 선택된 탭 (state)
                        onChange={handleTabChange} // 탭 변경 시 실행할 함수
                        aria-label="마이페이지 탭"
                        variant="scrollable" // 탭이 많아지면 스크롤 가능
                        allowScrollButtonsMobile
                        indicatorColor="primary"
                        textColor="primary"
                    >
                        <Tab icon={<Person />} label="프로필 수정" id="tab-0" aria-controls="tabpanel-0" />
                        <Tab icon={<Lock />} label="비밀번호 변경" id="tab-1" aria-controls="tabpanel-1" />
                        <Tab icon={<DeleteForever />} label="회원 탈퇴" id="tab-2" aria-controls="tabpanel-2" />
                        
                        {/* 관리자 경고 탭 (아이콘에 Badge 추가) */}
                        <Tab
                            icon={
                                <Badge
                                    badgeContent={warningBadgeContent} // "10+" 또는 숫자
                                    color="warning"
                                    invisible={warningsTotalCount === 0} // 0개면 배지 숨김
                                >
                                    <PersonOutline />
                                </Badge>
                            }
                            label="관리자 경고"
                            id="tab-3"
                            aria-controls="tabpanel-3"
                        />
                        
                        {/* 공지/알림 탭 (아이콘에 Badge 추가) */}
                        <Tab
                            icon={
                                <Badge
                                    badgeContent={noticeBadgeContent} // "10+" 또는 숫자
                                    color="error"
                                    invisible={notificationsTotalUnreadCount === 0} // 0개면 배지 숨김
                                >
                                    <Email />
                                </Badge>
                            }
                            label="공지 / 알림"
                            id="tab-4"
                            aria-controls="tabpanel-4"
                        />
                    </Tabs>
                </Box>
                
                {/* --- 탭 패널들 (내용) --- */}
                
                {/* 탭 0: 프로필 수정 */}
                <TabPanel value={tabValue} index={0}> 
                    <Box component="form" onSubmit={handleProfileSubmit} noValidate sx={{ p: { xs: 0, sm: 1 } }}> 
                        <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>개인정보 수정</Typography>
                        <Grid container spacing={3}>
                            <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="사용자명" value={user?.username || ''} disabled helperText="사용자명은 변경할 수 없습니다." />
                            </Grid>
                            <Grid item xs={12} sm={6}>
                                <TextField fullWidth label="이름" name="name" value={profileData.name} onChange={handleProfileChange} error={!!profileErrors.name} helperText={profileErrors.name} required InputProps={{ startAdornment: (<InputAdornment position="start"><PersonOutline /></InputAdornment>) }} />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField fullWidth label="이메일" name="email" type="email" value={profileData.email} onChange={handleProfileChange} error={!!profileErrors.email} helperText={profileErrors.email} required InputProps={{ startAdornment: (<InputAdornment position="start"><Email /></InputAdornment>) }} />
                            </Grid>
                            <Grid item xs={12}>
                                <TextField fullWidth label="전화번호" name="phone" value={profileData.phone} onChange={handleProfileChange} error={!!profileErrors.phone} helperText={profileErrors.phone} InputProps={{ startAdornment: (<InputAdornment position="start"><Phone /></InputAdornment>) }} />
                            </Grid>
                        </Grid>
                        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}><Button type="submit" variant="contained" disabled={loading} startIcon={loading ? <CircularProgress size={20} /> : null}> {loading ? '수정 중...' : '프로필 저장'} </Button></Box>
                    </Box>
                </TabPanel>
                
                {/* 탭 1: 비밀번호 변경 */}
                <TabPanel value={tabValue} index={1}> 
                    <Box component="form" onSubmit={handlePasswordSubmit} noValidate sx={{ p: { xs: 0, sm: 1 } }}> 
                        <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>비밀번호 변경</Typography>
                        <Grid container spacing={2}>
                            <Grid item xs={12}><TextField fullWidth label="현재 비밀번호" name="currentPassword" type={showPasswords.current ? 'text' : 'password'} value={passwordData.currentPassword} onChange={handlePasswordChange} error={!!passwordErrors.currentPassword} helperText={passwordErrors.currentPassword || ' '} required InputProps={{ endAdornment: (<InputAdornment position="end"><IconButton onClick={() => togglePasswordVisibility('current')} edge="end">{showPasswords.current ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment>) }} /></Grid>
                            <Grid item xs={12}><TextField fullWidth label="새 비밀번호" name="newPassword" type={showPasswords.new ? 'text' : 'password'} value={passwordData.newPassword} onChange={handlePasswordChange} error={!!passwordErrors.newPassword} helperText={passwordErrors.newPassword || '8자 이상, 영문/숫자/특수문자 포함 권장'} required InputProps={{ endAdornment: (<InputAdornment position="end"><IconButton onClick={() => togglePasswordVisibility('new')} edge="end">{showPasswords.new ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment>) }} /></Grid>
                            {/* 비밀번호 강도(Strength) 표시 바 */}
                            <Grid item xs={12}>{passwordData.newPassword && (<Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: -1 }}> <LinearProgress variant="determinate" value={passwordStrength * 25} color={passwordStrengthColor} sx={{ height: 6, borderRadius: 3, flexGrow: 1 }} /> <Typography variant="caption" color={`${passwordStrengthColor}.main`} sx={{ fontWeight: 'medium' }}>{passwordStrengthText}</Typography> </Box>)}</Grid>
                            <Grid item xs={12}><TextField fullWidth label="새 비밀번호 확인" name="confirmPassword" type={showPasswords.confirm ? 'text' : 'password'} value={passwordData.confirmPassword} onChange={handlePasswordChange} error={!!passwordErrors.confirmPassword} helperText={passwordErrors.confirmPassword || ' '} required InputProps={{ endAdornment: (<InputAdornment position="end"><IconButton onClick={() => togglePasswordVisibility('confirm')} edge="end">{showPasswords.confirm ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment>) }} /></Grid>
                        </Grid>
                        <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}><Button type="submit" variant="contained" disabled={loading} startIcon={loading ? <CircularProgress size={20} /> : null}> {loading ? '변경 중...' : '비밀번호 변경'} </Button></Box>
                    </Box>
                </TabPanel>
                
                {/* 탭 2: 회원 탈퇴 */}
                <TabPanel value={tabValue} index={2}> 
                    <Box sx={{ p: { xs: 0, sm: 1 } }}> 
                        <Typography variant="h6" gutterBottom color="error" sx={{ mb: 2 }}>회원 탈퇴</Typography>
                        {/* user.enabled가 false (비활성화/탈퇴 신청 상태)이면 '탈퇴 취소' 버튼을 보여줌 */}
                        {user?.enabled === false ? (
                            <Box>
                                <Alert severity="info" sx={{ mb: 3 }} icon={<PersonOutline />}> <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 1 }}>계정 탈퇴 처리 안내</Typography> <Typography variant="body2"> 회원님의 계정은 현재 탈퇴 신청이 완료되어 비활성화 상태입니다.<br /> 탈퇴 신청일로부터 3일 이내에는 아래 버튼을 통해 탈퇴를 취소하고 계정을 복구할 수 있습니다.<br /> 유예 기간(3일)이 지나면 모든 정보가 영구 삭제되어 복구가 불가능합니다. </Typography> </Alert>
                                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}> <Button variant="contained" color="primary" onClick={handleCancelWithdrawal} disabled={loading} size="large"> {loading ? <CircularProgress size={24} color="inherit" /> : '탈퇴 신청 취소하기'} </Button> </Box>
                            </Box>
                        ) : (
                            // '탈퇴 신청' 버튼을 보여줌
                            <Box>
                                <Alert severity="warning" sx={{ mb: 3 }}> 회원 탈퇴를 신청하시면 계정이 즉시 비활성화되며, 3일의 유예 기간 후 영구 삭제됩니다.<br /> 삭제된 정보는 복구할 수 없으니 신중하게 결정해주세요. </Alert>
                                <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}> <Button variant="outlined" color="error" onClick={() => setDeleteDialog(true)} startIcon={<DeleteForever />} size="large"> 회원 탈퇴 신청하기 </Button> </Box>
                            </Box>
                        )}
                    </Box>
                </TabPanel>

                {/* 탭 3: 관리자 경고 */}
                <TabPanel value={tabValue} index={3}>
                    <Typography variant="h6" sx={{ mb: 1 }}>관리자 경고</Typography>
                    {/* 경고 로딩 중이면 스피너 표시 */}
                    {warningsLoading ? (<Box sx={{ p: 2, display: 'flex', justifyContent: 'center' }}><CircularProgress size={24} /></Box>)
                        // 로딩 끝났는데 목록이 0개면
                        : warnings.length === 0 ? (<Typography color="text.secondary" sx={{ p: 2, textAlign: 'center' }}>받은 경고가 없습니다.</Typography>)
                            // 목록이 1개 이상이면
                            : (
                                <Box>
                                    {/* 컨트롤: 모두 선택, 선택 삭제 */}
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, px: 1 }}>
                                        <FormControlLabel
                                            control={<Checkbox size="small" 
                                                checked={warnings.length > 0 && selectedWarnings.length === warnings.length} // 모두 선택됨
                                                indeterminate={selectedWarnings.length > 0 && selectedWarnings.length < warnings.length} // 일부만 선택됨
                                                onChange={handleSelectAllWarnings} 
                                                disabled={warnings.length === 0} 
                                            />}
                                            label={`모두 선택 (${selectedWarnings.length}/${warnings.length})`}
                                            sx={{ mr: 1, '& .MuiTypography-root': { fontSize: '0.875rem' } }}
                                        />
                                        <Tooltip title="선택한 경고 삭제">
                                            {/* 선택된 게 없으면 버튼 비활성화 */}
                                            <Button size="small" variant="outlined" color="error" onClick={handleBulkDeleteWarnings} disabled={selectedWarnings.length === 0} startIcon={<DeleteIcon />}> 선택 삭제 </Button>
                                        </Tooltip>
                                    </Box>
                                    <Divider sx={{ mb: 1.5 }} />
                                    {/* 경고 목록 (스크롤 영역) */}
                                    <Box sx={{ maxHeight: 300, overflowY: 'auto', pr: 1 }}>
                                        {/* 'warnings' 배열을 .map()으로 순회하며 Alert 컴포넌트 생성 */}
                                        {warnings.map(w => (
                                            <Alert key={w.id} severity="warning" variant="outlined" icon={<PersonOutline fontSize="inherit" />}
                                                sx={{ 
                                                    mb: 1, display: 'flex', alignItems: 'center', cursor: 'pointer', 
                                                    // 선택됐는지 여부에 따라 테두리/배경색 변경
                                                    borderColor: selectedWarnings.includes(w.id) ? 'error.main' : 'warning.light', 
                                                    bgcolor: selectedWarnings.includes(w.id) ? 'error.lighter' : undefined, 
                                                    '& .MuiAlert-action': { alignItems: 'center', mr: -0.5 }, 
                                                    '&:hover': { borderColor: selectedWarnings.includes(w.id) ? 'error.dark' : 'warning.main', bgcolor: 'rgba(255, 167, 38, 0.08)' } 
                                                }}
                                                onClick={() => handleWarningSelection(w.id)} // 아이템 클릭 시 선택
                                                // 휴지통 아이콘 버튼
                                                action={
                                                    <Tooltip title="이 경고 삭제">
                                                        <IconButton aria-label="delete warning" size="small" color="inherit" onClick={(e) => { e.stopPropagation(); handleDeleteWarning(w.id); }}>
                                                            <DeleteIcon fontSize="inherit" />
                                                        </IconButton>
                                                    </Tooltip>} 
                                            >
                                                <Box>
                                                    <Typography variant="body2" sx={{ fontWeight: 500 }}>{w.message || '경고 내용 없음'}</Typography>
                                                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}> {w.createdAt ? formatTimestamp(w.createdAt) : '시간 정보 없음'} </Typography>
                                                </Box>
                                            </Alert>
                                        ))}
                                    </Box>
                                    {/* 페이지네이션 (전체 페이지가 1개 초과일 때만 보임) */}
                                    {warningsTotalPages > 1 && (<Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, pt: 1.5, borderTop: 1, borderColor: 'divider' }}> 
                                        <Pagination 
                                            count={warningsTotalPages} // 전체 페이지 수
                                            page={warningsPage + 1} // 현재 페이지 (state는 0부터 시작, Pagination은 1부터 시작)
                                            onChange={(e, value) => loadUserWarnings(value - 1)} // 페이지 클릭 시 해당 페이지 로드
                                            color="primary" size="small" showFirstButton showLastButton /> 
                                    </Box>)}
                                </Box>
                            )}
                </TabPanel>

                {/* 탭 4: 공지/알림 */}
                <TabPanel value={tabValue} index={4}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                            <Typography variant="h6">공지 / 알림</Typography>
                            {/* 탭 내부 제목 옆에도 총 개수 배지 표시 */}
                        </Box>
                    </Box>

                    {/* 알림 로딩 중이면 스켈레톤 UI 표시 */}
                    {notificationsLoading ? (<Grid container spacing={1} sx={{ p: 1 }}>{[...Array(3)].map((_, idx) => (<Grid item xs={12} key={idx}><Skeleton variant="rounded" height={80} /></Grid>))}</Grid>)
                        // 로딩 끝났는데 0개면
                        : notifications.length === 0 ? (<Typography color="text.secondary" sx={{ p: 3, textAlign: 'center' }}>표시할 알림이 없습니다.</Typography>)
                            // 목록이 1개 이상이면
                            : (
                                <Box>
                                    {/* 컨트롤: 모두 선택, 선택 삭제 */}
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1, px: 1 }}>
                                        <FormControlLabel
                                            control={<Checkbox size="small" 
                                                checked={notifications.length > 0 && selectedNotifications.length === notifications.length} 
                                                indeterminate={selectedNotifications.length > 0 && selectedNotifications.length < notifications.length} 
                                                onChange={handleSelectAllNotifications} 
                                                disabled={notifications.length === 0} 
                                            />}
                                            label={`모두 선택 (${selectedNotifications.length}/${notifications.length})`}
                                            sx={{ mr: 1, '& .MuiTypography-root': { fontSize: '0.875rem' } }}
                                        />
                                        <Tooltip>
                                            <Button size="small" variant="outlined" color="error" onClick={handleBulkDeleteNotifications} disabled={selectedNotifications.length === 0} startIcon={<DeleteIcon />}> 전체 삭제 </Button>
                                        </Tooltip>
                                    </Box>
                                    <Divider sx={{ mb: 1.5 }} />
                                    {/* 알림 목록 (스크롤 영역) */}
                                    <Box sx={{ maxHeight: 400, overflowY: 'auto', pr: 1 }}>
                                        {/* 'notifications' 배열을 .map()으로 순회 */}
                                        {notifications.map(n => (
                                            <Paper key={n.id} variant="outlined" elevation={0}
                                                sx={{ 
                                                    p: 1.5, mb: 1, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', 
                                                    // 안 읽은(isRead:false) 알림은 배경색 다르게
                                                    bgcolor: n.isRead ? 'background.paper' : 'primary.lighter', 
                                                    cursor: 'pointer', border: '1px solid', 
                                                    // 선택된 알림은 테두리색 다르게
                                                    borderColor: selectedNotifications.includes(n.id) ? 'primary.main' : 'divider', 
                                                    borderRadius: 1, transition: 'border-color 0.2s, background-color 0.2s, box-shadow 0.2s', 
                                                    '&:hover': { borderColor: 'primary.light', bgcolor: n.isRead ? 'action.hover' : 'primary.lighter', boxShadow: 1 } 
                                                }}
                                                // 알림 클릭 시: 선택 + 만약 안 읽은 알림이면 '읽음' 처리 함수 호출
                                                onClick={() => { handleNotificationSelection(n.id); if (!n.isRead) handleMarkNotificationRead(n.id); }} >
                                                <Box sx={{ flexGrow: 1, mr: 1 }}>
                                                    <Typography variant="subtitle1" sx={{ fontWeight: n.isRead ? 400 : 600, display: 'flex', alignItems: 'center' }}>
                                                        {/* 안 읽은 알림이면 파란 점(dot) 표시 */}
                                                        {!n.isRead && <Badge color="primary" variant="dot" sx={{ mr: 0.8, ml: -0.5 }} />}
                                                        {n.title || '알림'}
                                                    </Typography>
                                                    <Typography variant="body2" color={n.isRead ? "text.secondary" : "text.primary"} sx={{ mt: 0.5, wordBreak: 'break-word' }}>
                                                        {n.message || '내용 없음'}
                                                    </Typography>
                                                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                                                        {n.createdAt ? formatTimestamp(n.createdAt) : ''}
                                                    </Typography>
                                                </Box>
                                                {/* X 아이콘 (목록에서 제거) */}
                                                <Tooltip title="목록에서 제거">
                                                    <IconButton aria-label="dismiss notification" size="small" onClick={(e) => { e.stopPropagation(); handleDeleteNotification(n.id); }} sx={{ color: 'text.secondary', '&:hover': { color: 'error.main' } }} >
                                                        <DeleteIcon fontSize="small" />
                                                    </IconButton>
                                                </Tooltip>
                                            </Paper>
                                        ))}
                                    </Box>
                                    {/* 페이지네이션 (전체 페이지가 1개 초과일 때만 보임) */}
                                    {notificationsTotalPages > 1 && (
                                        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2, pt: 1.5, borderTop: 1, borderColor: 'divider' }}>
                                            <Pagination count={notificationsTotalPages} page={notificationsPage + 1} onChange={(e, value) => loadUserNotifications(value - 1)} color="primary" size="small" showFirstButton showLastButton />
                                        </Box>
                                    )}
                                </Box>
                            )}
                </TabPanel>
            </Paper>


            {/* --- 예약 내역 섹션 --- */}
            <Paper sx={{ width: '100%', p: { xs: 1.5, sm: 3 }, mb: 3, transition: 'box-shadow 0.3s', '&:hover': { boxShadow: 4 } }}>
                <Typography variant="h5" gutterBottom sx={{ display: 'flex', alignItems: 'center', mb: 2 }}> <EventNote sx={{ mr: 1, color: 'primary.main' }} /> 예약 내역 </Typography>
                {/* 예약 목록 로딩 중이면 스켈레톤 UI */}
                {reservationsLoading ? (<Grid container spacing={2}>{[...Array(2)].map((_, index) => (<Grid item xs={12} md={6} key={index}><Skeleton variant="rounded" height={150} /></Grid>))}</Grid>)
                    // 로딩 끝났는데 0개면
                    : reservations.length === 0 ? (<Box sx={{ textAlign: 'center', py: 6, border: '1px dashed', borderColor: 'divider', borderRadius: 1 }}> <EventNote sx={{ fontSize: 50, color: 'grey.400', mb: 1 }} /> <Typography variant="h6" color="text.secondary" gutterBottom>예약 내역이 없습니다.</Typography> <Typography color="text.secondary" sx={{ mb: 3 }}>새로운 여행을 계획하고 객실을 예약해보세요.</Typography> <Button variant="contained" component={RouterLink} to="/rooms" size="large"> 객실 보러가기 </Button> </Box>)
                        // 목록이 1개 이상이면
                        : (
                            <Grid container spacing={2}>
                                {/* 'reservations' 배열을 .map()으로 순회 */}
                                {reservations.map((reservation, index) => { 
                                    // --- 예약 상태 (확정, 숙박 중, 완료, 취소) 계산 ---
                                    const today = new Date(); today.setHours(0, 0, 0, 0);
                                    const checkInDate = new Date(reservation.checkInDate || 0); checkInDate.setHours(0, 0, 0, 0);
                                    const checkOutDate = new Date(reservation.checkOutDate || 0); checkOutDate.setHours(0, 0, 0, 0);
                                    let status = { label: '정보 없음', color: 'default', icon: <EventNote /> };
                                    if (reservation.status === 'CANCELLED') { status = { label: '예약 취소됨', color: 'error', icon: <Cancel /> }; }
                                    else if (reservation.status === 'CONFIRMED') {
                                        if (checkInDate > today) status = { label: '예약 확정', color: 'success', icon: <CalendarToday /> };
                                        else if (checkInDate <= today && checkOutDate >= today) status = { label: '숙박 중', color: 'info', icon: <Bed /> };
                                        else status = { label: '숙박 완료', color: 'default', icon: <CheckCircle /> };
                                    } else if (reservation.status === 'PENDING') status = { label: '예약 대기', color: 'warning', icon: <PersonOutline /> };
                                    // --- 상태 계산 끝 ---

                                    return (
                                        <Grid item xs={12} md={6} key={reservation.id || `res-${index}`}>
                                            <Paper variant="outlined" sx={{ p: 2, display: 'flex', flexDirection: 'column', height: '100%', '&:hover': { borderColor: 'primary.main', boxShadow: 1 } }}>
                                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                                                    {/* 계산된 상태(status)를 Chip 컴포넌트로 표시 */}
                                                    <Chip icon={status.icon} label={status.label} color={status.color} size="small" variant="outlined" />
                                                    <Button size="small" onClick={() => handleOpenDetails(reservation)}>상세 정보</Button>
                                                </Box>
                                                <Divider sx={{ mb: 1.5 }} />
                                                {/* 예약 카드 컴포넌트에 예약 정보(reservation) 전달 */}
                                                <ReservationCard reservation={reservation} onReservationUpdate={loadUserReservations} isSummary={true} />
                                            </Paper>
                                        </Grid>
                                    );
                                })}
                            </Grid>
                        )}
            </Paper>


            {/* --- 5. Dialogs & Snackbar (팝업 및 알림창) --- */}
            
            {/* 삭제/숨김 확인 팝업 (Dialog) */}
            <Dialog open={deleteConfirmDialog.open} onClose={() => setDeleteConfirmDialog({ open: false, type: '', mode: '', id: null, ids: [] })} maxWidth="xs" fullWidth aria-labelledby="delete-confirm-title" aria-describedby="delete-confirm-description" >
                <DialogTitle id="delete-confirm-title">{deleteConfirmDialog.mode === 'bulk' ? '일괄 처리 확인' : '처리 확인'}</DialogTitle>
                <DialogContent>
                    <DialogContentText id="delete-confirm-description">
                        {/* 팝업 state의 mode와 type에 따라 다른 텍스트 표시 */}
                        {deleteConfirmDialog.mode === 'bulk'
                            ? `선택한 ${deleteConfirmDialog.type === 'warning' ? '경고' : '알림'} ${deleteConfirmDialog.ids.length}개를 목록에서 제거하시겠습니까?`
                            : `이 ${deleteConfirmDialog.type === 'warning' ? '경고' : '알림'}을 목록에서 제거하시겠습니까?`
                        }
                        <br />
                        <Typography variant="caption" color="text.secondary" component="span" sx={{ display: 'block', mt: 1 }}>
                            {deleteConfirmDialog.type === 'warning'
                                ? '경고는 영구적으로 삭제됩니다.'
                                : '개인 알림은 영구 삭제되고, 전체 공지는 목록에서 숨겨집니다.'
                            }
                            {' 이 작업은 되돌릴 수 없습니다.'}
                        </Typography>
                    </DialogContentText>
                </DialogContent>
                <DialogActions sx={{ px: 2, pb: 2 }}>
                    <Button onClick={() => setDeleteConfirmDialog({ open: false, type: '', mode: '', id: null, ids: [] })} color="inherit"> 취소 </Button>
                    <Button onClick={handleDeleteConfirm} color="error" variant="contained" autoFocus> 확인 </Button>
                </DialogActions>
            </Dialog>

            {/* 회원 탈퇴 팝업 (Dialog) */}
            <Dialog open={deleteDialog} onClose={() => { setDeleteDialog(false); setDeletePassword(''); setDeleteError(''); }} maxWidth="sm" fullWidth>
                <DialogTitle color="error" sx={{ borderBottom: 1, borderColor: 'divider' }}>회원 탈퇴 확인</DialogTitle>
                <DialogContent sx={{ pt: '20px !important' }}>
                    <DialogContentText sx={{ mb: 2 }}> 회원 탈퇴를 계속하시려면 현재 계정의 비밀번호를 입력해주세요. 탈퇴 시 모든 정보가 영구적으로 삭제됩니다. </DialogContentText>
                    <Alert severity="warning" sx={{ mb: 2 }} icon={<DeleteForever fontSize="inherit" />}> <strong>중요 안내:</strong> 탈퇴 요청 즉시 계정이 비활성화되며, 3일의 유예 기간 후 모든 데이터가 영구 삭제되어 복구가 불가능합니다. 유예 기간 중에는 탈퇴를 취소할 수 있습니다. </Alert>
                    <TextField 
                        autoFocus 
                        margin="normal" 
                        label="비밀번호 확인" 
                        type="password" 
                        fullWidth 
                        variant="outlined" 
                        value={deletePassword} 
                        onChange={(e) => { setDeletePassword(e.target.value); setDeleteError(''); }} 
                        error={!!deleteError} // deleteError state에 값이 있으면 true
                        helperText={deleteError || ' '} 
                        sx={{ mt: 1 }} 
                        // 엔터 키 눌렀을 때도 탈퇴 시도
                        onKeyPress={(e) => { if (e.key === 'Enter' && !loading && deletePassword) handleDeleteAccount(e); }} 
                    />
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2, borderTop: 1, borderColor: 'divider' }}> 
                    <Button onClick={() => { setDeleteDialog(false); setDeletePassword(''); setDeleteError(''); }} color="inherit">취소</Button> 
                    <Button onClick={handleDeleteAccount} color="error" variant="contained" disabled={loading || !deletePassword}> 
                        {loading ? <CircularProgress size={20} color="inherit" /> : '탈퇴 진행'} 
                    </Button> 
                </DialogActions>
            </Dialog>

            {/* 하단 알림창 (Snackbar) */}
            <Snackbar 
                open={snackbar.open} // state의 open 값
                autoHideDuration={4000} // 4초 후 자동으로 닫힘
                onClose={handleSnackbarClose} // 닫힐 때 실행할 함수
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} 
            >
                {/* 스낵바 내부의 Alert UI */}
                <Alert key={snackbar.message} onClose={handleSnackbarClose} severity={snackbar.severity} sx={{ width: '100%', boxShadow: 6 }} variant="filled" elevation={6}> 
                    {snackbar.message} 
                </Alert>
            </Snackbar>

            {/* 예약 상세 팝업 (Dialog) */}
            <Dialog open={detailModalOpen} onClose={handleCloseDetails} maxWidth="sm" fullWidth scroll="paper">
                <DialogTitle sx={{ borderBottom: 1, borderColor: 'divider' }}>예약 상세 정보</DialogTitle>
                {/* selectedReservation state에 값이 있을 때만 내용 표시 */}
                {selectedReservation ? (
                    <DialogContent dividers sx={{ pt: 2, '& ul': { p: 0 } }}>
                        <Typography variant="h6" component="div" gutterBottom sx={{ fontWeight: 600 }}> 
                            {selectedReservation.room?.name || `예약 번호: ${selectedReservation.id}` || '객실 정보 없음'} 
                        </Typography>
                        {/* List 형태로 예약 정보 나열 */}
                        <List dense disablePadding>
                            <ListItem sx={{ pb: 0.5 }}><ListItemIcon sx={{ minWidth: 36 }}><EventNote fontSize="small" /></ListItemIcon><ListItemText primary="예약 번호" secondary={selectedReservation.id || '-'} /></ListItem>
                            <ListItem sx={{ py: 0.5 }}><ListItemIcon sx={{ minWidth: 36 }}><CalendarToday fontSize="small" /></ListItemIcon><ListItemText primary="숙박 기간" secondary={`${selectedReservation.checkInDate || '?'} ~ ${selectedReservation.checkOutDate || '?'}`} /></ListItem>
                            <ListItem sx={{ py: 0.5 }}><ListItemIcon sx={{ minWidth: 36 }}><Bed fontSize="small" /></ListItemIcon><ListItemText primary="객실 정보" secondary={`${selectedReservation.room?.type || '?'} / ${selectedReservation.room?.roomNumber ? ` ${selectedReservation.room.roomNumber}호` : '호수 미정'}`} /></ListItem>
                            <ListItem sx={{ py: 0.5 }}><ListItemIcon sx={{ minWidth: 36 }}><Person fontSize="small" /></ListItemIcon><ListItemText primary="투숙 인원" secondary={`총 ${selectedReservation.numAdults || '?'} 명`} /></ListItem>
                            <ListItem sx={{ pt: 0.5 }}>
                                <ListItemIcon sx={{ minWidth: 36 }}> {selectedReservation.status === 'CONFIRMED' ? <CheckCircle fontSize="small" color="success" /> : selectedReservation.status === 'CANCELLED' ? <Cancel fontSize="small" color="error" /> : selectedReservation.status === 'PENDING' ? <PersonOutline fontSize="small" color="warning" /> : <EventNote fontSize="small" color="disabled" />} </ListItemIcon>
                                <ListItemText primary="예약 상태" secondary={selectedReservation.status || '알 수 없음'} />
                            </ListItem>
                        </List>
                        {/* 특별 요청 사항이 있을 때만 표시 */}
                        {selectedReservation.specialRequest && (
                            <Box sx={{ mt: 2, p: 1.5, bgcolor: 'grey.100', borderRadius: 1 }}> <Typography variant="body2" sx={{ fontWeight: 'medium' }}>요청사항:</Typography> <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, whiteSpace: 'pre-wrap' }}> {selectedReservation.specialRequest} </Typography> </Box>
                        )}
                    </DialogContent>
                ) : (
                    // 혹시 selectedReservation이 null이면 로딩 스피너 표시
                    <DialogContent sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 150 }}> <CircularProgress /> </DialogContent>
                )
                }
                <DialogActions sx={{ borderTop: 1, borderColor: 'divider', px: 2, py: 1.5 }}> <Button onClick={handleCloseDetails}>닫기</Button> </DialogActions>
            </Dialog>

        </Container>
    );
};

// MyPage 컴포넌트를 다른 파일에서 import할 수 있도록 내보내기
export default MyPage;