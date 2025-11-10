import React, { useState, useEffect, useMemo, useRef } from 'react'; // React와 다양한 Hooks 임포트
import { Link } from 'react-router-dom'; // 페이지 이동을 위한 Link 컴포넌트 임포트
import { Container, Typography, Box, IconButton, useMediaQuery, Paper, Divider, Chip, Button } from '@mui/material'; // Material UI 컴포넌트 임포트
import { useTheme } from '@mui/material/styles'; // MUI 테마 접근을 위한 Hook

// 캐러셀 네비게이션 아이콘 임포트
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';

// 분리된 객실 데이터와 아이콘 맵 임포트 (./RoomData.js 파일)
import { rooms, featureIcons } from './RoomData'; 

// --- 캐러셀에 표시될 개별 객실 카드 컴포넌트 ---
// props: room(객실 데이터), index(배열 내 인덱스), currentSlide(현재 슬라이드 인덱스), cardsToShow(화면에 보이는 카드 수), isMobile(모바일 여부)
const RoomCard = ({ room, index, currentSlide, cardsToShow, isMobile }) => {

    // 현재 슬라이드에서 중앙에 위치할 카드의 인덱스 계산
    const centerIndex = currentSlide + Math.floor(cardsToShow / 2);
    // 현재 카드가 중앙 카드인지 확인 (모바일에서는 항상 true로 간주하여 강조)
    const isCenter = isMobile ? true : index === centerIndex;

    return (
        // 카드 UI를 위한 Paper 컴포넌트 (중앙 카드일 경우 더 높은 그림자 적용)
        <Paper
            elevation={isCenter ? 12 : 4} // 중앙 카드는 그림자 높게(12), 나머지는 낮게(4)
            sx={{
                flex: '0 0 auto', // 캐러셀 아이템 기본 스타일 (flex item 크기 고정)
                width: isMobile ? 'calc(100vw - 64px)' : 320, // 모바일에서는 화면 너비에 맞게, 데스크탑은 320px 고정
                borderRadius: 4, // 둥근 모서리
                overflow: 'hidden', // 내용 넘침 숨김
                transition: 'all 0.4s ease-in-out', // 모든 속성 변경 시 부드러운 전환 효과
                opacity: isCenter ? 1 : 0.6, // 중앙 카드는 불투명, 나머지는 반투명
                transform: isCenter ? (isMobile ? 'scale(1)' : 'scale(1.05)') : 'scale(1)', // 중앙 카드 확대 효과 (모바일 제외)
                boxShadow: isCenter ? '0 20px 40px -15px rgba(0,0,0,0.3)' : '0 16px 30px -10px rgba(0,0,0,0.2)', // 중앙 카드 그림자 강조
                display: 'flex', // 내부 요소 정렬 위해 flex 사용
                flexDirection: 'column', // 내부 요소를 세로로 배치 (이미지 위, 텍스트 아래)
                '&:hover': { // 마우스 호버 시 효과
                    transform: isMobile ? 'scale(1)' : 'translateY(-8px) scale(1.05)', // 약간 위로 이동하며 확대 (모바일 제외)
                    boxShadow: '0 20px 40px -15px rgba(0,0,0,0.3)', // 그림자 강조
                },
            }}
        >
            {/* 카드 상단 이미지 영역 */}
            <Box sx={{ position: 'relative' }}> {/* 내부 그라데이션 오버레이를 위한 relative 포지션 */}
                {/* 객실 이미지 */}
                <Box
                    component="img" // img 태그로 렌더링
                    src={room.image}
                    alt={room.name}
                    sx={{
                        width: '100%', // 너비 꽉 채움
                        height: 200, // 높이 고정
                        objectFit: 'cover', // 비율 유지하며 꽉 채움 (잘릴 수 있음)
                        display: 'block', // 이미지 하단 여백 제거
                    }}
                />
                {/* 이미지 하단에 어두운 그라데이션 효과 추가 */}
                <Box
                    sx={{
                        position: 'absolute', bottom: 0, left: 0, width: '100%', height: '40%',
                        background: 'linear-gradient(to top, rgba(0,0,0,0.2), transparent)', // 아래에서 위로 투명해지는 검은색 그라데이션
                    }}
                />
            </Box>
            {/* 카드 하단 텍스트 내용 영역 */}
            <Box sx={{ p: 3, textAlign: 'left', flexGrow: 1, display: 'flex', flexDirection: 'column' }}> {/* 내부 요소들을 세로로 배치하고, 남은 공간 채우기 */}
                {/* 객실 이름 */}
                <Typography variant="h6" component="h3" fontWeight="bold" gutterBottom>
                    {room.name}
                </Typography>
                {/* 객실 설명 (최소 높이 지정, 공간 부족 시 자동으로 늘어남) */}
                <Typography variant="body2" color="text.secondary" sx={{ minHeight: 60, mb: 2, flexGrow: 1 }}>
                    {room.desc}
                </Typography>
                {/* 객실 특징(feature) 표시 영역 */}
                <Box>
                    {/* features 배열에서 최대 3개까지만 추출하여 Chip으로 표시 */}
                    {room.features.slice(0, 3).map((feature) => (
                        <Chip
                            key={feature} // 고유 key
                            // featureIcons 맵에서 특징 텍스트에 맞는 아이콘 가져오기 (없으면 기본 아이콘)
                            icon={featureIcons[feature] || featureIcons["default"]}
                            label={feature} // 특징 텍스트
                            size="small" // 작은 크기
                            sx={{ mr: 1, mb: 1, bgcolor: 'grey.200' }} // 오른쪽/아래 여백, 배경색
                        />
                    ))}
                </Box>
                
                {/* "더보기" 버튼 영역 */}
                <Box sx={{ mt: 2, textAlign: 'right' }}> {/* 위쪽 여백, 오른쪽 정렬 */}
                    {/* 버튼 클릭 시 해당 객실 상세 페이지로 이동하는 Link */}
                    <Button 
                        component={Link} // Button을 Link처럼 동작하게 함
                        // 동적 URL 생성 (예: /rooms/superior-room)
                        to={`/rooms/${room.id}`} 
                        size="small" // 작은 크기
                        variant="outlined" // 테두리 스타일
                        endIcon={<ArrowForwardIosIcon fontSize="small" />} // 버튼 끝에 화살표 아이콘 추가
                    >
                        더보기
                    </Button>
                </Box>
            </Box>
        </Paper>
    );
};

// --- 메인 Rooms 컴포넌트 (캐러셀 페이지 전체) ---
function Rooms() {
    // 테마 및 미디어 쿼리 훅 사용
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md')); // 중간 크기(md) 미만일 때 true (모바일/태블릿)
    const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md')); // 작은 크기(sm)와 중간 크기(md) 사이일 때 true (태블릿)

    // 캐러셀 설정 상수
    const AUTOPLAY_INTERVAL = 2500; // 자동 넘김 간격 (2.5초)
    const TRANSITION_DURATION = '0.7s'; // 슬라이드 전환 시간

    // 캐러셀 상태 변수
    const [currentSlide, setCurrentSlide] = useState(0); // 현재 보여지는 슬라이드 인덱스
    const [transitionEnabled, setTransitionEnabled] = useState(true); // 슬라이드 전환 효과 활성화 여부
    const [isPaused, setIsPaused] = useState(false); // 마우스 호버 시 자동 넘김 일시정지 여부
    const [isTransitioning, setIsTransitioning] = useState(false); // 현재 슬라이드가 전환 중인지 여부
    
    // 슬라이더 DOM 요소 참조 및 터치 시작 X 좌표 상태
    const sliderRef = useRef(null);
    const [touchStartX, setTouchStartX] = useState(0);

    // 화면 크기에 따라 한 번에 보여줄 카드 개수 계산 (모바일 1개, 태블릿 2개, 데스크탑 3개)
    const cardsToShow = useMemo(() => isMobile ? 1 : isTablet ? 2 : 3, [isMobile, isTablet]);

    // 무한 캐러셀을 위한 데이터 확장 (원본 배열 앞뒤로 카드 복제)
    const extendedRooms = useMemo(() => {
        if (rooms.length === 0) return []; // 원본 데이터 없으면 빈 배열 반환
        const startClones = rooms.slice(rooms.length - cardsToShow); // 원본 배열 끝에서 cardsToShow 만큼 복제
        const endClones = rooms.slice(0, cardsToShow); // 원본 배열 처음에서 cardsToShow 만큼 복제
        return [...startClones, ...rooms, ...endClones]; // 복제본 + 원본 + 복제본 순서로 합침
    }, [cardsToShow]); // cardsToShow 값이 변경될 때만 재계산

    // 컴포넌트 마운트 시 또는 cardsToShow 변경 시 초기 슬라이드 위치 설정
    useEffect(() => {
        // 실제 첫 번째 객실이 중앙에 오도록 인덱스 설정 (복제된 카드 건너뛰기)
        setCurrentSlide(cardsToShow); 
    }, [cardsToShow]);

    // 자동 넘김 로직 (일시정지 상태가 아닐 때만 작동)
    useEffect(() => {
        if (isPaused || !extendedRooms.length) return; // 일시정지 중이거나 데이터 없으면 중단
        // AUTOPLAY_INTERVAL 간격으로 handleNext 함수 실행
        const timer = setInterval(() => {
            handleNext();
        }, AUTOPLAY_INTERVAL);
        // 컴포넌트 언마운트 시 또는 상태 변경 전에 타이머 정리
        return () => clearInterval(timer); 
    }, [isPaused, extendedRooms.length]); // isPaused 또는 extendedRooms.length 변경 시 재실행 // eslint-disable-line react-hooks/exhaustive-deps

    // 이전 슬라이드로 이동하는 함수
    const handlePrev = () => {
        if (isTransitioning) return; // 전환 중이면 무시
        setIsTransitioning(true); // 전환 시작 상태로 변경
        setCurrentSlide(prev => prev - 1); // 현재 슬라이드 인덱스 1 감소
    };
    // 다음 슬라이드로 이동하는 함수
    const handleNext = () => {
        if (isTransitioning) return; // 전환 중이면 무시
        setIsTransitioning(true); // 전환 시작 상태로 변경
        setCurrentSlide(prev => prev + 1); // 현재 슬라이드 인덱스 1 증가
    };

    // 슬라이드 전환 애니메이션 종료 시 실행되는 함수 (무한 캐러셀 루프 처리)
    const handleTransitionEnd = () => {
        // 현재 슬라이드가 앞쪽 복제본 영역에 있는지 확인
        const isAtFirstClone = currentSlide < cardsToShow;
        // 현재 슬라이드가 뒤쪽 복제본 영역에 있는지 확인
        const isAtLastClone = currentSlide >= rooms.length + cardsToShow;
        
        // 앞쪽 복제본 영역에 도달했다면 (예: 인덱스 0, 1, 2)
        if (isAtFirstClone) {
            setTransitionEnabled(false); // 전환 효과를 잠시 끔 (순간 이동처럼 보이게)
            // 실제 마지막 객실 그룹 위치로 이동 (예: 인덱스 0 -> 6)
            setCurrentSlide(rooms.length + currentSlide); 
        } 
        // 뒤쪽 복제본 영역에 도달했다면 (예: 인덱스 9, 10, 11)
        else if (isAtLastClone) {
            setTransitionEnabled(false); // 전환 효과를 잠시 끔
            // 실제 첫 번째 객실 그룹 위치로 이동 (예: 인덱스 9 -> 3)
            setCurrentSlide(currentSlide - rooms.length);
        } 
        // 복제본 영역이 아니면 (정상 범위 내 슬라이드)
        else {
            setIsTransitioning(false); // 전환 종료 상태로 변경
        }
    };

    // 무한 캐러셀 루프를 위해 잠시 껐던 전환 효과를 다시 켜는 로직
    useEffect(() => {
        // transitionEnabled가 false로 변경된 후 (루프 이동 직후)
        if (!transitionEnabled) {
            // 아주 짧은 시간(50ms) 후에 다시 true로 설정하여 다음 사용자 인터랙션 시 애니메이션이 적용되도록 함
            const timer = setTimeout(() => {
                setTransitionEnabled(true);
                setIsTransitioning(false); // 전환 상태도 확실히 종료
            }, 50);
            // 타이머 클린업
            return () => clearTimeout(timer);
        }
    }, [transitionEnabled]); // transitionEnabled 값이 변경될 때만 실행

    // 터치 시작 시 X 좌표 저장
    const handleTouchStart = (e) => {
        setTouchStartX(e.touches[0].clientX); // 첫 번째 터치 지점의 X 좌표 저장
    };

    // 터치 이동 시 X 좌표 변화량 계산하여 좌우 스와이프 감지
    const handleTouchMove = (e) => {
        if (touchStartX === 0) return; // 터치 시작점이 없으면 무시
        const currentX = e.touches[0].clientX; // 현재 터치 지점의 X 좌표
        const diff = touchStartX - currentX; // 이동 거리 계산 (양수: 오른쪽->왼쪽, 음수: 왼쪽->오른쪽)
        
        // 일정 거리(50px) 이상 움직였을 때만 스와이프로 간주
        if (Math.abs(diff) > 50) { 
            if (diff > 0) { // 오른쪽에서 왼쪽으로 스와이프
                handleNext(); // 다음 슬라이드로
            } else { // 왼쪽에서 오른쪽으로 스와이프
                handlePrev(); // 이전 슬라이드로
            }
            setTouchStartX(0); // 스와이프 처리 후 시작점 초기화 (연속 스와이프 방지)
        }
    };

    // 슬라이더 이동 거리 계산
    const cardWidth = isMobile ? window.innerWidth - 64 : 320; // 카드 너비 (모바일 고려)
    const cardWidthWithGap = cardWidth + (isMobile ? 16 : 24); // 카드 너비 + 간격
    const sliderOffset = -currentSlide * cardWidthWithGap; // 현재 슬라이드 인덱스에 따른 기본 이동 거리
    // 모바일에서 카드를 화면 중앙에 배치하기 위한 추가 오프셋 계산
    const mobileCenteringOffset = isMobile ? (window.innerWidth - cardWidth) / 2 - 16 : 0; // (화면너비 - 카드너비)/2 - 좌우여백/2

    // 페이지네이션(점 표시) 계산
    const totalPages = Math.ceil(rooms.length / cardsToShow); // 전체 페이지 수
    // 현재 슬라이드 인덱스를 실제 페이지 번호(0부터 시작)로 변환
    const effectiveCurrentPage = Math.floor((currentSlide - cardsToShow) / (isMobile ? 1 : cardsToShow)); // 복제본 인덱스 제외하고 계산
    // 페이지 번호가 음수나 totalPages 이상이 되는 경우를 처리하여 0 ~ totalPages-1 범위로 맞춤
    const currentPage = (effectiveCurrentPage % totalPages + totalPages) % totalPages;

    // 페이지네이션 점 클릭 시 해당 페이지로 이동하는 함수
    const goToPage = (pageIndex) => {
        if (isTransitioning) return; // 전환 중이면 무시
        setIsTransitioning(true); // 전환 시작
        // 클릭된 페이지 인덱스를 실제 슬라이드 인덱스로 변환
        const slideIndex = isMobile ? pageIndex : pageIndex * cardsToShow; // 모바일은 1페이지당 1카드, 아니면 1페이지당 cardsToShow 카드
        // 복제본 영역을 고려하여 최종 슬라이드 인덱스 설정
        setCurrentSlide(slideIndex + cardsToShow); 
    }
 
    // 컴포넌트 렌더링 시작
    return (
        // 전체 캐러셀 섹션 컨테이너 (배경 그라데이션, 상하 여백)
        <Box sx={{ background: 'linear-gradient(to bottom, #f5f7fa, #e0e5ec)', py: 8 }}>
            {/* 컨텐츠 최대 너비 제한 및 모바일 좌우 여백 제거 */}
            <Container maxWidth={isMobile ? false : "lg"} disableGutters={isMobile}>
                {/* 캐러셀 영역 배경 Paper (데스크탑에서만 블러 효과 적용) */}
                 <Paper elevation={0} sx={{ p: isMobile ? 0 : { xs: 2, sm: 4 }, borderRadius: isMobile ? 0 : 4, bgcolor: isMobile ? 'transparent' : 'rgba(255, 255, 255, 0.7)', backdropFilter: isMobile ? 'none' : 'blur(10px)' }}>
                     {/* 페이지 제목 및 설명 영역 */}
                     <Box sx={{ px: isMobile ? 2 : 0 }}> {/* 모바일 좌우 패딩 */}
                         <Typography variant="h3" component="h1" gutterBottom align="center" fontWeight="bold" fontFamily="'Playfair Display', serif">
                             Our Rooms
                         </Typography>
                         <Typography align="center" color="text.secondary" sx={{ mb: 2, maxWidth: '700px', mx: 'auto' }}>
                             Dev hotel은 비즈니스를 위한 메인 타워와 럭셔리한 휴식을 위한 이그제큐티브 타워로 나뉘어 운영됩니다.
                         </Typography>
                         {/* 구분선과 중앙 칩 */}
                         <Divider sx={{ my: 4, mx: 'auto', width: 'auto', maxWidth: '200px' }}>
                             <Chip label="SELECT YOUR ROOM" color="primary" />
                         </Divider>
                     </Box>

                     {/* 캐러셀 슬라이더 및 네비게이션 버튼 영역 */}
                     <Box
                        sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                        onMouseEnter={() => setIsPaused(true)} // 마우스 진입 시 자동 넘김 멈춤
                        onMouseLeave={() => setIsPaused(false)} // 마우스 이탈 시 자동 넘김 재개
                     >
                        {/* 이전 버튼 (데스크탑 전용) */}
                        <IconButton onClick={handlePrev} sx={{ position: 'absolute', left: -20, zIndex: 10, bgcolor: 'rgba(255, 255, 255, 0.7)', border: '1px solid #ddd', '&:hover': { bgcolor: 'white' }, display: { xs: 'none', md: 'inline-flex' } }} >
                             <ArrowBackIosNewIcon />
                        </IconButton>

                        {/* 슬라이더 창 (보이는 영역, 터치 이벤트 처리) */}
                        <Box sx={{ width: '100%', overflow: 'hidden' }} ref={sliderRef} onTouchStart={handleTouchStart} onTouchMove={handleTouchMove}>
                            {/* 실제 카드들이 움직이는 컨테이너 */}
                            <Box
                                sx={{
                                    display: 'flex', // 가로 배치
                                    gap: isMobile ? 2 : 3, // 카드 간격 (모바일/데스크탑)
                                    py: 2, // 상하 패딩
                                    px: isMobile ? 0 : 5, // 좌우 패딩 (데스크탑 전용)
                                    transition: transitionEnabled ? `transform ${TRANSITION_DURATION} cubic-bezier(0.25, 0.1, 0.25, 1)` : 'none', // 슬라이드 애니메이션
                                    // 계산된 위치로 이동 (모바일 중앙 정렬 오프셋 포함)
                                    transform: `translateX(${sliderOffset + mobileCenteringOffset}px)`, 
                                }}
                                onTransitionEnd={handleTransitionEnd} // 애니메이션 종료 이벤트 리스너
                            >
                                {/* 확장된 객실 데이터 배열을 순회하며 RoomCard 렌더링 */}
                                {extendedRooms.map((room, index) => (
                                    <RoomCard 
                                        key={`${room.id}-${index}`} // 고유 key (객실 id와 인덱스 조합)
                                        room={room} 
                                        index={index}
                                        currentSlide={currentSlide}
                                        cardsToShow={cardsToShow}
                                        isMobile={isMobile}
                                    />
                                ))}
                            </Box>
                        </Box>

                        {/* 다음 버튼 (데스크탑 전용) */}
                        <IconButton onClick={handleNext} sx={{ position: 'absolute', right: -20, zIndex: 10, bgcolor: 'rgba(255, 255, 255, 0.7)', border: '1px solid #ddd', '&:hover': { bgcolor: 'white' }, display: { xs: 'none', md: 'inline-flex' } }} >
                            <ArrowForwardIosIcon />
                        </IconButton>
                    </Box>

                    {/* 페이지네이션 (점) 영역 */}
                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 3 }}>
                         {/* 전체 페이지 수만큼 점 생성 */}
                         {Array.from({ length: totalPages }).map((_, index) => (
                             <Box
                                 key={index} // 고유 key
                                 onClick={() => goToPage(index)} // 클릭 시 해당 페이지로 이동
                                 sx={{
                                     height: 10, // 점 높이
                                     // 현재 페이지 점은 길게, 나머지는 짧게
                                     width: currentPage === index ? 30 : 10, 
                                     borderRadius: 5, // 둥근 모양
                                     // 현재 페이지 점은 primary 색상, 나머지는 회색
                                     bgcolor: currentPage === index ? 'primary.main' : 'grey.400', 
                                     mx: 0.5, // 점 사이 가로 여백
                                     cursor: 'pointer', // 마우스 커서 변경
                                     transition: 'all 0.4s', // 부드러운 크기/색상 변경 효과
                                 }}
                             />
                         ))}
                     </Box>
                 </Paper>
             </Container>
        </Box>
    );
}

// Rooms 컴포넌트 내보내기
export default Rooms;