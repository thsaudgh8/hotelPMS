// React 라이브러리 및 state 관리를 위한 'useState' 훅을 가져옵니다.
import React, { useState } from 'react';

// Material-UI(MUI)에서 UI 구성을 위한 다양한 컴포넌트들을 가져옵니다.
import {
    Card,             // 정보를 담는 카드 UI
    CardContent,      // 카드 내부에 콘텐츠를 담는 영역
    Typography,       // 텍스트 표시용 컴포넌트
    Box,              // 레이아웃을 위한 범용 컨테이너 (div와 유사)
    Chip,             // 상태 등을 표시하기 좋은 작은 UI 요소
    Grid,             // 반응형 레이아웃을 위한 그리드 시스템
    Divider,          // 콘텐츠 구분을 위한 가로선
    Button,           // 클릭 가능한 버튼
    Dialog,           // 팝업 형태의 모달 창 (다이얼로그)
    DialogTitle,      // 다이얼로그 제목
    DialogContent,    // 다이얼로그 본문
    DialogContentText,// 다이얼로그 본문 텍스트
    DialogActions,    // 다이얼로그 하단 버튼 영역
    Alert             // 경고 또는 에러 메시지 표시용
} from '@mui/material';

// Material-UI(MUI)에서 사용할 아이콘들을 가져옵니다.
import {
    EventNote,        // 예약 번호 아이콘
    Room,             // 객실 정보 아이콘
    Person,           // 예약자 정보 아이콘
    Phone,            // 전화번호 아이콘
    Email,            // 이메일 아이콘
    CalendarToday,    // 숙박 기간 아이콘
    AccessTime        // 예약 일시 아이콘
} from '@mui/icons-material';

// 예약 관련 API(조회, 취소 등)를 호출하기 위한 서비스 모듈을 가져옵니다.
import { reservationService } from '../services/hotelService';

/**
 * 개별 예약 정보를 표시하는 카드 컴포넌트입니다.
 * @param {object} reservation - 표시할 예약 정보 객체
 * @param {function} onReservationUpdate - 예약 상태 변경(예: 취소) 시 부모 컴포넌트에 알리는 콜백 함수
 */
const ReservationCard = ({ reservation, onReservationUpdate }) => {
    
    // '예약 취소' 확인 다이얼로그(팝업)의 열림/닫힘 상태를 관리하는 state입니다.
    const [cancelDialog, setCancelDialog] = useState(false);
    
    // 예약 취소 API가 호출되는 동안의 로딩 상태를 관리하는 state입니다.
    const [loading, setLoading] = useState(false);
    
    // API 호출 실패 시 에러 메시지를 저장하는 state입니다.
    const [error, setError] = useState('');

    /**
     * '예약 취소' 버튼 클릭 시 실행되는 비동기 함수입니다.
     * 예약 취소 API를 호출하고, 성공 시 부모 컴포넌트에 알립니다.
     */
    const handleCancelReservation = async () => {
        try {
            // 로딩 상태를 true로 변경하여 버튼 등을 비활성화합니다.
            setLoading(true);
            // 이전 에러 메시지가 있다면 초기화합니다.
            setError('');
            
            // 'reservationService'를 통해 예약 취소 API를 호출합니다.
            await reservationService.cancelReservation(reservation.id);
            
            // API 호출 성공 시, 취소 확인 다이얼로그를 닫습니다.
            setCancelDialog(false);

            // 'onReservationUpdate' prop이 부모로부터 전달되었다면,
            if (onReservationUpdate) {
                // 함수를 호출하여 부모 컴포넌트에게 예약 목록 새로고침이 필요함을 알립니다.
                onReservationUpdate();
            }
        } catch (error) {
            // API 호출 중 에러가 발생한 경우
            console.error('예약 취소 실패:', error); // 개발자 확인용 에러 로그
            // 사용자에게 보여줄 에러 메시지를 state에 저장합니다.
            setError('예약 취소에 실패했습니다. 다시 시도해주세요.');
        } finally {
            // API 호출이 성공하든 실패하든, 항상 로딩 상태를 false로 되돌립니다.
            setLoading(false);
        }
    };

    /**
     * 예약 상태(status) 문자열을 받아 MUI Chip에 적합한 색상(color)과
     * 한글 텍스트(text)를 반환하는 헬퍼 함수입니다.
     * @param {string} status - 예약 상태 (예: 'CONFIRMED')
     * @returns {{color: string, text: string}}
     */
    const getStatusInfo = (status) => {
        switch (status) {
            case 'CONFIRMED':
                return { color: 'success', text: '확정' }; // 초록색
            case 'PENDING':
                return { color: 'warning', text: '대기중' }; // 주황색
            case 'CANCELLED':
                return { color: 'error', text: '취소됨' }; // 빨간색
            case 'COMPLETED':
                return { color: 'info', text: '완료' }; // 파란색
            case 'PAID':
                return { color: 'success', text: '결제완료' }; // 초록색
            default:
                // 정의되지 않은 상태값의 경우, 기본 색상과 원본 텍스트를 반환합니다.
                return { color: 'default', text: status };
        }
    };

    // 현재 예약의 상태 정보를 가져옵니다. (예: { color: 'success', text: '확정' })
    const statusInfo = getStatusInfo(reservation.status);

    /**
     * 날짜 문자열(ISO 형식 등)을 받아 'YYYY년 MM월 DD일' 형식의
     * 한국어 날짜 문자열로 포맷팅하는 헬퍼 함수입니다.
     * @param {string} dateString - 변환할 날짜 문자열
     * @returns {string} 포맷팅된 한국어 날짜
     */
    const formatDate = (dateString) => {
        // 날짜 데이터가 없는 경우 빈 문자열을 반환합니다.
        if (!dateString) return '';
        const date = new Date(dateString); // 문자열을 Date 객체로 변환
        // 'ko-KR' 로캘(지역 설정)에 맞춰 날짜 형식을 지정합니다.
        return date.toLocaleDateString('ko-KR', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    /**
     * 체크인/체크아웃 날짜를 받아 총 숙박 일수('N박')를 계산하는 헬퍼 함수입니다.
     * @param {string} checkIn - 체크인 날짜 문자열
     * @param {string} checkOut - 체크아웃 날짜 문자열
     * @returns {number} 숙박 일수
     */
    const calculateNights = (checkIn, checkOut) => {
        // 두 날짜 중 하나라도 없으면 0박을 반환합니다.
        if (!checkIn || !checkOut) return 0;
        
        const checkInDate = new Date(checkIn);
        const checkOutDate = new Date(checkOut);
        
        // 두 날짜 간의 시간 차이를 밀리초(ms) 단위로 계산합니다.
        const timeDiff = checkOutDate.getTime() - checkInDate.getTime();
        
        // 밀리초를 일(day) 단위로 변환하고, 'Math.ceil'로 올림 처리합니다.
        // (1000ms * 60초 * 60분 * 24시간 = 1일)
        return Math.ceil(timeDiff / (1000 * 3600 * 24));
    };

    // 현재 예약의 숙박 일수를 계산합니다.
    const nights = calculateNights(reservation.checkIn, reservation.checkOut);

    // 컴포넌트가 실제로 렌더링할 JSX(HTML과 유사한) 구조입니다.
    return (
        <Card
            // 'sx' prop은 MUI 컴포넌트에 커스텀 스타일을 적용할 때 사용합니다.
            sx={{
                mb: 2, // margin-bottom: 2 (테마 기본 간격의 2배)
                border: '1px solid #e0e0e0', // 얇은 회색 테두리
                height: '380px', // 카드의 높이를 380px로 고정합니다.
                '&:hover': { // 마우스를 카드 위에 올렸을 때 (hover) 스타일
                    boxShadow: 3, // 그림자 효과 (기본 테마 레벨 3)
                    transform: 'translateY(-2px)', // Y축(수직)으로 2px만큼 위로 이동
                    transition: 'all 0.2s ease-in-out' // 부드러운 애니메이션 효과
                }
            }}
        >
            <CardContent sx={{ height: '100%', overflow: 'auto' }}>
                {/* 카드 상단 헤더: 예약 번호와 상태 칩 */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    {/* 예약 번호 (h6 스타일) */}
                    <Typography variant="h6" component="h3" sx={{ display: 'flex', alignItems: 'center' }}>
                        <EventNote sx={{ mr: 1, color: 'primary.main' }} />
                        {/* reservationNumber가 있으면 그것을, 없으면 ID를 이용해 표시합니다 (Fallback). */}
                        {reservation.reservationNumber || `예약 #${reservation.id}`}
                    </Typography>
                    
                    {/* 예약 상태 칩 */}
                    <Chip
                        label={statusInfo.text} // 표시할 텍스트 (예: '확정')
                        color={statusInfo.color} // 적용할 색상 (예: 'success')
                        size="small" // 작은 크기
                        variant="outlined" // 테두리 스타일
                    />
                </Box>

                {/* 헤더와 본문 내용 구분선 */}
                <Divider sx={{ mb: 2 }} />

                {/* 예약 상세 정보 (그리드 레이아웃) */}
                <Grid container spacing={2}>
                    
                    {/* 1. 객실 정보 섹션 */}
                    <Grid item xs={12}>
                        <Box sx={{ mb: 2 }}>
                            {/* 섹션 소제목 (아이콘 포함) */}
                            <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <Room sx={{ mr: 1, fontSize: 18 }} />
                                객실 정보
                            </Typography>
                            {/* 객실 정보 내용 (CSS Grid 사용) */}
                            <Box sx={{
                                display: 'grid',
                                // 화면 크기에 따른 열(column) 정의
                                gridTemplateColumns: {
                                    xs: '1fr', // 모바일(xs)에서는 1열 (한 줄에 하나씩)
                                    sm: '120px minmax(300px, 1fr)' // 작은 화면(sm) 이상에서는 2열 (레이블 120px, 값 나머지)
                                },
                                gap: 1, // 항목 간 간격
                                // 이 Box 내부의 모든 Typography 컴포넌트에 적용
                                '& .MuiTypography-root': {
                                    whiteSpace: 'nowrap', // 텍스트 줄바꿈 방지
                                    overflow: 'hidden', // 영역을 벗어난 텍스트 숨김
                                    textOverflow: 'ellipsis' // 숨겨진 텍스트는 '...'로 표시
                                },
                                // 'info-row' 클래스를 가진 Box에 적용
                                '& .info-row': {
                                    display: 'flex',
                                    flexDirection: {
                                        xs: 'column', // 모바일에선 세로 배치 (레이블 아래 값)
                                        sm: 'row'     // 데스크탑에선 가로 배치 (레이블 옆 값)
                                    },
                                    gap: 1,
                                    mb: { xs: 2, sm: 0 }
                                }
                            }}>
                                <Box className="info-row">
                                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold' }}>방 번호:</Typography>
                                    <Typography variant="body2">{reservation.roomNumber || 'N/A'}</Typography>
                                </Box>
                                <Box className="info-row">
                                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold' }}>방 타입:</Typography>
                                    <Typography variant="body2">{reservation.roomType || 'N/A'}</Typography>
                                </Box>
                            </Box>
                        </Box>
                    </Grid>

                    {/* 2. 예약자 정보 섹션 (객실 정보와 동일한 구조) */}
                    <Grid item xs={12}>
                        <Box sx={{ mb: 2 }}>
                            <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <Person sx={{ mr: 1, fontSize: 18 }} />
                                예약자 정보
                            </Typography>
                            {/* 스타일링 Box (객실 정보와 동일) */}
                            <Box sx={{
                                display: 'grid',
                                gridTemplateColumns: {
                                    xs: '1fr',
                                    sm: '120px minmax(300px, 1fr)'
                                },
                                gap: 1,
                                '& .MuiTypography-root': {
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                },
                                '& .info-row': {
                                    display: 'flex',
                                    flexDirection: {
                                        xs: 'column',
                                        sm: 'row'
                                    },
                                    gap: 1,
                                    mb: { xs: 2, sm: 0 }
                                }
                            }}>
                                <Box className="info-row">
                                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold' }}>이름:</Typography>
                                    <Typography variant="body2">{reservation.guestName || 'N/A'}</Typography>
                                </Box>
                                <Box className="info-row">
                                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold' }}>연락처:</Typography>
                                    <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center' }}>
                                        <Phone sx={{ mr: 0.5, fontSize: 14 }} />
                                        {reservation.guestPhone || 'N/A'}
                                    </Typography>
                                </Box>
                                <Box className="info-row">
                                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 'bold' }}>이메일:</Typography>
                                    <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center' }}>
                                        <Email sx={{ mr: 0.5, fontSize: 14 }} />
                                        {reservation.guestEmail || 'N/A'}
                                    </Typography>
                                </Box>
                            </Box>
                        </Box>
                    </Grid>

                    {/* 3. 숙박 기간 섹션 */}
                    <Grid item xs={12}>
                        <Box sx={{ mb: 2 }}>
                            <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <CalendarToday sx={{ mr: 1, fontSize: 18 }} />
                                숙박 기간
                            </Typography>
                            <Box sx={{
                                display: 'grid',
                                // 레이블(120px)과 값(나머지) 2열 그리드
                                gridTemplateColumns: '120px minmax(300px, 1fr)', 
                                gap: 1,
                                // 이 섹션의 텍스트 스타일 (다른 섹션과 다름)
                                '& .MuiTypography-root': {
                                    whiteSpace: 'normal',   // 줄바꿈 허용
                                    overflow: 'visible',  // 텍스트 잘림 방지
                                    textOverflow: 'unset' // 말줄임표(...) 제거
                                }
                            }}>
                                <Typography variant="body2" color="text.secondary">체크인:</Typography>
                                {/* 'formatDate' 헬퍼 함수를 사용해 날짜 포맷팅 */}
                                <Typography variant="body2" color="text.secondary">{formatDate(reservation.checkIn)}</Typography>
                                
                                <Typography variant="body2" color="text.secondary">체크아웃:</Typography>
                                <Typography variant="body2" color="text.secondary">{formatDate(reservation.checkOut)}</Typography>
                                
                                <Typography variant="body2" color="text.secondary">숙박:</Typography>
                                {/* 'calculateNights' 헬퍼 함수로 계산된 값 사용 */}
                                <Typography variant="body2" color="text.secondary">{nights}박 {nights + 1}일</Typography>
                            </Box>
                        </Box>
                    </Grid>

                    {/* 4. 예약 일시 섹션 */}
                    <Grid item xs={12}>
                        <Box sx={{ mb: 1 }}>
                            <Typography variant="subtitle2" sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                                <AccessTime sx={{ mr: 1, fontSize: 18 }} />
                                예약 일시
                            </Typography>
                            <Box sx={{
                                display: 'grid',
                                gridTemplateColumns: '120px minmax(300px, 1fr)',
                                gap: 1,
                                // (참고: 이 섹션은 다시 말줄임표 스타일을 사용합니다)
                                '& .MuiTypography-root': {
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                }
                            }}>
                                <Typography variant="body2" color="text.secondary">예약일:</Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {/* 'createdAt' 날짜가 존재할 때만 포맷팅합니다. */}
                                    {reservation.createdAt ? formatDate(reservation.createdAt) : 'N/A'}
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>

                    {/* 5. 요청사항 섹션 (조건부 렌더링) */}
                    {/* 'reservation.message'에 값이 있을 때만 이 Grid를 렌더링합니다. */}
                    {reservation.message && (
                        <Grid item xs={12}>
                            <Box sx={{ mb: 1 }}>
                                <Typography variant="subtitle2" sx={{ mb: 1 }}>
                                    요청사항
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {reservation.message}
                                </Typography>
                            </Box>
                        </Grid>
                    )}
                </Grid>

                {/* 6. 액션 버튼 (예약 취소 버튼, 조건부 렌더링) */}
                {/* 예약 상태가 '확정' 또는 '대기중'일 때만 버튼을 표시합니다. */}
                {(reservation.status === 'CONFIRMED' || reservation.status === 'PENDING') && (
                    <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                        <Button
                            variant="outlined" // 테두리 버튼
                            color="error" // 빨간색
                            size="small" // 작은 크기
                            // 클릭 시 'cancelDialog' state를 true로 변경하여 다이얼로그를 엽니다.
                            onClick={() => setCancelDialog(true)}
                        >
                            예약 취소
                        </Button>
                    </Box>
                )}
            </CardContent>

            {/* 예약 취소 확인 다이얼로그 */}
            <Dialog
                open={cancelDialog} // 'cancelDialog' state가 true일 때 열림
                // 다이얼로그 바깥 클릭 시 실행 (다이얼로그 닫기)
                onClose={() => setCancelDialog(false)} 
                maxWidth="sm" // 최대 너비
                fullWidth // 사용 가능한 최대 너비 사용
            >
                <DialogTitle>예약 취소 확인</DialogTitle>
                <DialogContent>
                    <DialogContentText>
                        정말로 이 예약을 취소하시겠습니까?
                    </DialogContentText>
                    <DialogContentText sx={{ mt: 1, fontWeight: 'bold' }}>
                        {/* 취소할 예약 번호 확인 */}
                        예약번호: {reservation.reservationNumber || `#${reservation.id}`}
                    </DialogContentText>
                    
                    {/* 에러 메시지 표시 (조건부 렌더링) */}
                    {/* 'error' state에 값이 있을 때만 Alert를 표시합니다. */}
                    {error && (
                        <Alert severity="error" sx={{ mt: 2 }}>
                            {error}
                        </Alert>
                    )}
                </DialogContent>
                <DialogActions>
                    {/* '아니오' 버튼 (취소) */}
                    <Button
                        onClick={() => {
                            setCancelDialog(false); // 다이얼로그 닫기
                            setError(''); // 에러 메시지 초기화
                        }}
                        disabled={loading} // API 호출 중(loading)일 때 비활성화
                    >
                        아니오
                    </Button>
                    
                    {/* '예, 취소합니다' 버튼 (실행) */}
                    <Button
                        onClick={handleCancelReservation} // 실제 취소 함수 호출
                        color="error" // 빨간색
                        variant="contained" // 채워진 스타일
                        disabled={loading} // API 호출 중(loading)일 때 비활성화
                    >
                        {/* 로딩 상태에 따라 버튼 텍스트 변경 */}
                        {loading ? '취소 중...' : '예, 취소합니다'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Card>
    );
};

// ReservationCard 컴포넌트를 다른 파일에서 import할 수 있도록 내보냅니다.
export default ReservationCard;