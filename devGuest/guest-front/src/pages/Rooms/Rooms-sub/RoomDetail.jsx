// React 및 관련 Hooks 임포트
import React, { useState, useEffect, useMemo, useRef } from 'react';
// React Router DOM에서 URL 파라미터와 페이지 이동 기능을 사용하기 위한 Hooks 임포트
import { useParams, useNavigate } from 'react-router-dom';
// Material UI의 다양한 컴포넌트 임포트
import {
    Container, Typography, Box, Paper, Grid, Chip, Button, Divider,
    List, ListItem, ListItemIcon, ListItemText, Stack, Accordion,
    AccordionSummary, AccordionDetails, Rating,
    Alert, AlertTitle, Card, CardActionArea, CardMedia, CardContent,
    IconButton, useMediaQuery,
    Modal, Fade, ButtonBase, Avatar,
    Fab, // 플로팅 액션 버튼 (모바일용)
    Tooltip // 아이콘 등에 마우스 오버 시 설명 표시
} from '@mui/material';
// Material UI 테마 및 반응형 디자인을 위한 Hooks 임포트
import { useTheme } from '@mui/material/styles';
// Material UI 아이콘 컴포넌트 임포트
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import SquareFootIcon from '@mui/icons-material/SquareFoot';
import PersonIcon from '@mui/icons-material/Person';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import PolicyIcon from '@mui/icons-material/Policy';
import StarIcon from '@mui/icons-material/Star';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import TrainIcon from '@mui/icons-material/Train';
import ArrowBackIosNewIcon from '@mui/icons-material/ArrowBackIosNew';
import ArrowForwardIosIcon from '@mui/icons-material/ArrowForwardIos';
import ShareIcon from '@mui/icons-material/Share';
import FormatQuoteIcon from '@mui/icons-material/FormatQuote';
import CloseIcon from '@mui/icons-material/Close';
import BreakfastDiningIcon from '@mui/icons-material/BreakfastDining';
import CancelIcon from '@mui/icons-material/Cancel';
import VideocamIcon from '@mui/icons-material/Videocam';
import ViewInArIcon from '@mui/icons-material/ViewInAr';
import MapIcon from '@mui/icons-material/Map';
import WifiIcon from '@mui/icons-material/Wifi';
import TvIcon from '@mui/icons-material/Tv';
import DeskIcon from '@mui/icons-material/Desk';
import CoffeeMakerIcon from '@mui/icons-material/CoffeeMaker';
import BathtubIcon from '@mui/icons-material/Bathtub';
import ShowerIcon from '@mui/icons-material/Shower';
import DryCleaningIcon from '@mui/icons-material/DryCleaning';
import LocalLaundryServiceIcon from '@mui/icons-material/LocalLaundryService';
import LockIcon from '@mui/icons-material/Lock';
import HairDryerIcon from '@mui/icons-material/Dry';
import BookOnlineIcon from '@mui/icons-material/BookOnline';

// 로컬 이미지 파일 임포트
import mapImage from './images/Information-around-the-hotel.jpg'; // 주변 정보 지도 이미지
// 각 객실별 갤러리 이미지 임포트
import superiorImg1 from './images/Superior-Room1-Image.jpg';
import superiorImg3 from './images/Superior-Room3-Image.jpg';
import grandDeluxeImg1 from './images/Grand Deluxe Room Gallery1-image.jpg';
import grandDeluxeImg3 from './images/Grand Deluxe Room Gallery3-image.jpg';
import juniorSuiteImg1 from './images/Junior-Suite-Gallery1-image.jpg';
import juniorSuiteImg3 from './images/Junior-Suite-Gallery3-image.jpg';
import premierImg1 from './images/Premier-Room-Gallery1-image.jpg';
import premierImg3 from './images/Premier-Room-Gallery3-image.jpg';
import deluxeSuiteImg1 from './images/Deluxe-Suite-Gallery1-image.jpg';
import deluxeSuiteImg3 from './images/Deluxe-Suite-Gallery3-image.jpg';
import royalSuiteImg1 from './images/Royal-Suite-Gallery1-image.jpg';
import royalSuiteImg3 from './images/Royal-Suite-Gallery3-image.jpg';


// 상위 폴더의 RoomData.js 파일에서 객실 데이터와 아이콘 맵 임포트
import { rooms, featureIcons } from '../RoomData';

// --- "함께 둘러보기" 캐러셀에 사용될 카드 UI 컴포넌트 ---
// props: room(표시할 객실 데이터), isMobile(모바일 여부), isCenter(중앙 카드 여부), navigate(페이지 이동 함수)
const RelatedRoomCard = ({ room, isMobile, isCenter, navigate }) => {
     return (
        // 카드 레이아웃 (중앙 카드는 그림자 강조)
        <Card
            elevation={isCenter ? 12 : 2} // 중앙이면 그림자 높게, 아니면 낮게
            sx={{
                flex: '0 0 auto', // 캐러셀 아이템 기본 너비/높이 유지
                width: isMobile ? 'calc(100vw - 128px)' : 300, // 너비 반응형 설정
                transition: 'all 0.4s ease-in-out', // 부드러운 전환 효과
                opacity: isCenter ? 1 : 0.7, // 중앙 카드 불투명도
                transform: isCenter ? 'scale(1.05)' : 'scale(0.95)', // 중앙 카드 확대
                boxShadow: isCenter ? '0 20px 40px -15px rgba(0,0,0,0.2)' : '0 10px 20px -10px rgba(0,0,0,0.1)', // 중앙 카드 그림자
            }}
        >
            {/* 카드 클릭 시 해당 객실 상세 페이지로 이동 */}
            <CardActionArea onClick={() => navigate(`/rooms/${room.id}`)}>
                {/* 객실 이미지 */}
                <CardMedia
                    component="img"
                    height="160"
                    image={room.image}
                    alt={room.name}
                />
                {/* 카드 하단 내용 */}
                <CardContent>
                    {/* 객실명 (한 줄 초과 시 ... 처리) */}
                    <Typography gutterBottom variant="h6" component="div" noWrap>
                        {room.name}
                    </Typography>
                    {/* 객실 설명 (최대 2줄 표시, 초과 시 ... 처리) */}
                    <Typography variant="body2" color="text.secondary" sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: '2',
                        WebkitBoxOrient: 'vertical',
                        minHeight: '40px' // 2줄 높이 확보
                    }}>
                        {room.desc}
                    </Typography>
                </CardContent>
            </CardActionArea>
        </Card>
    );
};

// --- "함께 둘러보기" 캐러셀 로직 컴포넌트 ---
// props: relatedRooms(표시할 객실 데이터 배열), navigate(페이지 이동 함수)
const RelatedRoomsCarousel = ({ relatedRooms, navigate }) => {
    const theme = useTheme(); // 테마 정보 가져오기
    const isMobile = useMediaQuery(theme.breakpoints.down('md')); // 중간 화면 크기 이하인지 확인

    // 캐러셀 설정값
    const AUTOPLAY_INTERVAL = 3000; // 자동 넘김 간격 (ms)
    const TRANSITION_DURATION = '0.7s'; // 슬라이드 전환 시간

    // 캐러셀 상태 관리 Hooks
    const [currentSlide, setCurrentSlide] = useState(0); // 현재 슬라이드 인덱스
    const [transitionEnabled, setTransitionEnabled] = useState(true); // CSS 전환 효과 활성화 여부
    const [isPaused, setIsPaused] = useState(false); // 마우스 오버로 인한 자동 넘김 일시정지 여부
    const [isTransitioning, setIsTransitioning] = useState(false); // 현재 슬라이드 전환 중 여부
    const sliderRef = useRef(null); // 슬라이더 DOM 요소 참조
    const [touchStartX, setTouchStartX] = useState(0); // 터치 시작 X 좌표

    // 화면 크기에 따라 한 번에 보여줄 카드 개수 계산
    const cardsToShow = useMemo(() => {
        if (isMobile) return 1; // 모바일에서는 1개
        return Math.min(relatedRooms.length, 3); // 데스크탑에서는 최대 3개 (객실 수보다 많지 않게)
    }, [isMobile, relatedRooms.length]);

    // 무한 슬라이드를 위해 객실 데이터 배열 앞뒤로 복제본 추가
    const extendedRooms = useMemo(() => {
        if (!relatedRooms || relatedRooms.length === 0) return []; // 데이터 없으면 빈 배열
        // 보여줄 카드 수보다 객실 수가 많아야 무한 슬라이드 가능
        if (relatedRooms.length > cardsToShow) {
            const startClones = relatedRooms.slice(relatedRooms.length - cardsToShow); // 끝부분 복제
            const endClones = relatedRooms.slice(0, cardsToShow); // 시작부분 복제
            return [...startClones, ...relatedRooms, ...endClones]; // [복제본, 원본, 복제본] 형태로 합치기
        }
        return relatedRooms; // 객실 수가 적으면 복제하지 않음
    }, [relatedRooms, cardsToShow]);

    // 무한 슬라이드 활성화 여부 확인
    const isInfinite = relatedRooms.length > cardsToShow;

    // 컴포넌트 마운트 또는 카드 개수 변경 시, 초기 슬라이드 인덱스 설정
    useEffect(() => {
        setCurrentSlide(isInfinite ? cardsToShow : 0); // 무한 슬라이드면 복제된 첫번째 카드 위치로, 아니면 0으로
    }, [cardsToShow, isInfinite]);

    // 자동 넘김 타이머 설정 및 해제
    useEffect(() => {
        if (isPaused || !extendedRooms.length || !isInfinite) return; // 일시정지, 데이터 없음, 무한 슬라이드 아닐 시 중단
        const timer = setInterval(() => {
            handleNext(); // 설정된 간격마다 다음 슬라이드로 이동
        }, AUTOPLAY_INTERVAL);
        return () => clearInterval(timer); // 컴포넌트 unmount 시 타이머 제거
    }, [isPaused, extendedRooms.length, isInfinite]); // 의존성 배열: 이 값들이 변경되면 useEffect 재실행 // eslint-disable-line react-hooks/exhaustive-deps

    // 이전 슬라이드로 이동
    const handlePrev = () => {
        if (isTransitioning) return; // 전환 중이면 무시
        if (!isInfinite && currentSlide === 0) return; // 무한 아니고 첫 슬라이드면 무시
        setIsTransitioning(true);
        setCurrentSlide(prev => prev - 1);
    };
    // 다음 슬라이드로 이동
    const handleNext = () => {
        if (isTransitioning) return; // 전환 중이면 무시
        if (!isInfinite && currentSlide >= relatedRooms.length - cardsToShow) return; // 무한 아니고 마지막 그룹이면 무시
        setIsTransitioning(true);
        setCurrentSlide(prev => prev + 1);
    };

    // 슬라이드 CSS 전환(transition) 종료 후 실행될 함수 (무한 루프 처리)
    const handleTransitionEnd = () => {
        if (!isInfinite) { // 무한 슬라이드 아니면 단순 상태 업데이트
            setIsTransitioning(false);
            return;
        }
        // 현재 슬라이드가 앞쪽/뒤쪽 복제본 영역에 있는지 확인
        const isAtFirstClone = currentSlide < cardsToShow;
        const isAtLastClone = currentSlide >= relatedRooms.length + cardsToShow;
        // 앞쪽 복제본 도착 시, 실제 마지막 슬라이드로 즉시 이동
        if (isAtFirstClone) {
            setTransitionEnabled(false); // 전환 효과 끄고
            setCurrentSlide(relatedRooms.length + currentSlide); // 위치 변경
        }
        // 뒤쪽 복제본 도착 시, 실제 첫 슬라이드로 즉시 이동
        else if (isAtLastClone) {
            setTransitionEnabled(false); // 전환 효과 끄고
            setCurrentSlide(currentSlide - relatedRooms.length); // 위치 변경
        }
        // 원본 슬라이드 영역 내에서는 전환 상태만 종료
        else {
            setIsTransitioning(false);
        }
    };

    // 루프 처리 후 잠시 껐던 전환 효과를 다시 켜는 Hook
    useEffect(() => {
        if (!transitionEnabled) { // 전환 효과가 꺼졌다면
            // 짧은 지연(50ms) 후 다시 켬
            const timer = setTimeout(() => {
                setTransitionEnabled(true);
                setIsTransitioning(false);
            }, 50);
            return () => clearTimeout(timer); // 클린업
        }
    }, [transitionEnabled]);

    // 터치 스크린 스와이프 시작 이벤트 핸들러
    const handleTouchStart = (e) => {
        setTouchStartX(e.touches[0].clientX); // 시작 X 좌표 저장
    };

    // 터치 스크린 스와이프 중 이벤트 핸들러
    const handleTouchMove = (e) => {
        if (touchStartX === 0) return; // 시작점 없으면 무시
        const currentX = e.touches[0].clientX; // 현재 X 좌표
        const diff = touchStartX - currentX; // 이동 거리
        if (Math.abs(diff) > 50) { // 50px 이상 이동 시 스와이프로 간주
            if (diff > 0) handleNext(); // 오른쪽 -> 왼쪽 스와이프
            else handlePrev(); // 왼쪽 -> 오른쪽 스와이프
            setTouchStartX(0); // 처리 후 시작점 초기화
        }
    };

    // 캐러셀 레이아웃 계산 변수들
    const cardWidth = isMobile ? window.innerWidth - 128 : 300; // 카드 너비 (모바일은 화면 너비 기반)
    const cardGap = isMobile ? 16 : 24; // 카드 간격
    const cardWidthWithGap = cardWidth + cardGap; // 카드 + 간격 너비
    const containerWidth = sliderRef.current?.offsetWidth || window.innerWidth; // 슬라이더 보이는 영역 너비
    const totalCardsWidth = cardWidth * cardsToShow + cardGap * (cardsToShow - 1); // 화면에 보이는 카드들의 총 너비
    const centeringOffset = (containerWidth - totalCardsWidth) / 2; // 중앙 정렬을 위한 오프셋
    const sliderOffset = -currentSlide * cardWidthWithGap; // 현재 슬라이드 인덱스 기반 이동 거리
    const totalOffset = sliderOffset + (isMobile ? (window.innerWidth - cardWidth) / 2 : centeringOffset); // 최종 이동 거리 (중앙 정렬 포함)

    return (
        // 캐러셀 전체 컨테이너, 마우스 호버 이벤트
        <Box
            sx={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center', py: 2 }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
        >
            {/* 이전 버튼 (데스크탑 전용) */}
            <IconButton
                onClick={handlePrev}
                sx={{
                    position: 'absolute', left: -10, zIndex: 10,
                    bgcolor: 'rgba(255, 255, 255, 0.7)', border: '1px solid #ddd',
                    '&:hover': { bgcolor: 'white' },
                    display: { xs: 'none', md: 'inline-flex' }
                }}
            >
                <ArrowBackIosNewIcon />
            </IconButton>
            {/* 슬라이더 보이는 영역 (overflow: hidden), 터치 이벤트 */}
            <Box
                sx={{ width: '100%', overflow: 'hidden' }}
                ref={sliderRef}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
            >
                {/* 실제로 움직이는 카드 컨테이너 */}
                <Box
                    sx={{
                        display: 'flex',
                        gap: `${cardGap}px`,
                        py: 2,
                        transition: transitionEnabled ? `transform ${TRANSITION_DURATION} cubic-bezier(0.25, 0.1, 0.25, 1)` : 'none',
                        transform: `translateX(${totalOffset}px)`, // 계산된 만큼 X축 이동
                    }}
                    onTransitionEnd={handleTransitionEnd} // 애니메이션 끝나면 루프 처리
                >
                    {/* 확장된 카드 배열을 map으로 돌려 RelatedRoomCard 렌더링 */}
                    {extendedRooms.map((room, index) => {
                        // 현재 중앙 카드 인덱스 계산
                        const centerIndex = isInfinite
                            ? currentSlide + Math.floor(cardsToShow / 2)
                            : Math.floor(cardsToShow / 2);
                        // 현재 카드가 중앙인지 여부
                        const isCenter = index === centerIndex || (isMobile && !isInfinite);
                        return (
                            <RelatedRoomCard
                                key={`${room.id}-${index}`}
                                room={room}
                                isMobile={isMobile}
                                isCenter={isCenter}
                                navigate={navigate}
                            />
                        );
                    })}
                </Box>
            </Box>
            {/* 다음 버튼 (데스크탑 전용) */}
            <IconButton
                onClick={handleNext}
                sx={{
                    position: 'absolute', right: -10, zIndex: 10,
                    bgcolor: 'rgba(255, 255, 255, 0.7)', border: '1px solid #ddd',
                    '&:hover': { bgcolor: 'white' },
                    display: { xs: 'none', md: 'inline-flex' }
                }}
            >
                <ArrowForwardIosIcon />
            </IconButton>
        </Box>
    );
};

// --- 편의시설 이름에 따른 아이콘 반환 함수 ---
const getAmenityIcon = (amenityName) => {
    const lowerCaseName = amenityName.toLowerCase(); // 소문자로 변환하여 비교
    // 키워드 포함 여부에 따라 아이콘 반환
    if (lowerCaseName.includes('wi-fi') || lowerCaseName.includes('와이파이')) return <WifiIcon color="primary" fontSize="small" />;
    if (lowerCaseName.includes('tv') || lowerCaseName.includes('티비')) return <TvIcon color="primary" fontSize="small" />;
    if (lowerCaseName.includes('데스크')) return <DeskIcon color="primary" fontSize="small" />;
    if (lowerCaseName.includes('금고')) return <LockIcon color="primary" fontSize="small" />;
    if (lowerCaseName.includes('네스프레소') || lowerCaseName.includes('커피')) return <CoffeeMakerIcon color="primary" fontSize="small" />;
    if (lowerCaseName.includes('욕조')) return <BathtubIcon color="primary" fontSize="small" />;
    if (lowerCaseName.includes('샤워')) return <ShowerIcon color="primary" fontSize="small" />;
    if (lowerCaseName.includes('어메니티')) return <LocalLaundryServiceIcon color="primary" fontSize="small" />;
    if (lowerCaseName.includes('드라이어')) return <HairDryerIcon color="primary" fontSize="small" />;
    if (lowerCaseName.includes('로브') || lowerCaseName.includes('슬리퍼')) return <DryCleaningIcon color="primary" fontSize="small" />;
    return <CheckCircleOutlineIcon color="primary" fontSize="small" />; // 매칭 안될 시 기본 체크 아이콘
};

// --- 메인 객실 상세 페이지 컴포넌트 ---
function RoomDetail() {
    // React Router Hooks
    const { roomId } = useParams(); // URL 파라미터에서 roomId 추출 (e.g., 'superior-room')
    const navigate = useNavigate(); // 페이지 이동 함수

    // 현재 roomId에 해당하는 객실 데이터 찾기
    const room = rooms.find(r => r.id === roomId);

    // Material UI Hooks
    const theme = useTheme(); // 테마 객체 가져오기
    const isMobile = useMediaQuery(theme.breakpoints.down('sm')); // 작은 화면(모바일) 여부 확인

    // 라이트박스(이미지 크게 보기) Modal 상태 관리
    const [modalOpen, setModalOpen] = useState(false); // Modal 열림/닫힘 상태
    const [selectedImage, setSelectedImage] = useState(''); // Modal에 표시할 이미지 URL
    // 이미지 클릭 시 Modal 열기
    const handleOpenModal = (imgSrc) => {
        setSelectedImage(imgSrc);
        setModalOpen(true);
    };
    // Modal 닫기
    const handleCloseModal = () => setModalOpen(false);

    // 클립보드 복사 성공/실패 피드백 메시지 상태
    const [shareFeedback, setShareFeedback] = useState('');

    // roomId가 변경될 때마다 페이지 최상단으로 스크롤 이동
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [roomId]);

    // --- 페이지에 표시될 데이터 가공 및 가상(Mock) 데이터 ---
    // 객실 크기 정보 추출 (예: '35㎡')
    const size = room ? room.features.find(f => f.includes('㎡')) : 'N/A';
    // 가상 데이터 (추후 실제 데이터로 대체 필요)
    const occupancy = '기준 2명 / 최대 3명';
    const view = '파노라마 시티뷰'; // 예시 값
    const mockRating = 4.5;
    const mockReviewCount = 120;
    const mockOffers = ["조식 포함", "무료 취소 가능"]; // 예시 혜택 뱃지

    // 현재 roomId에 따라 미니 갤러리 이미지 배열 선택
    const miniGalleryImages = useMemo(() => {
        // 기본 이미지 배열 (해당 객실 이미지가 없을 경우 사용)
        const defaultImages = [
            "https://images.unsplash.com/photo-1560200353-782f1b6e448b?q=80&w=800&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?q=80&w=800&auto=format&fit=crop",
            "https://images.unsplash.com/photo-1590490359854-dfba59ee83f8?q=80&w=800&auto=format&fit=crop"
        ];
        // roomId 값에 따라 분기하여 해당 객실 이미지 반환
        switch (roomId) {
            case 'superior-room':
                return [superiorImg1, defaultImages[1], superiorImg3]; // 1, 3번만 로컬 이미지 사용
            case 'grand-deluxe-room':
                return [grandDeluxeImg1, defaultImages[1], grandDeluxeImg3];
            case 'junior-suite':
                return [juniorSuiteImg1, defaultImages[1], juniorSuiteImg3];
            case 'premier-room':
                return [premierImg1, defaultImages[1], premierImg3]; // 프리미어 룸 추가
            case 'deluxe-suite':
                return [deluxeSuiteImg1, defaultImages[1], deluxeSuiteImg3];
            case 'royal-suite':
                return [royalSuiteImg1, defaultImages[1], royalSuiteImg3];
            default: // 그 외의 경우 기본 이미지 반환
                return defaultImages;
        }
    }, [roomId]); // roomId가 바뀔 때마다 재계산

    // 주변 정보 가상 데이터
    const nearby = {
        attractions: ['Dev 컨벤션 센터 (도보 5분)', '시그니처 몰 (도보 10분)', '중앙 호수 공원 (차량 5분)'],
        transport: ['Dev타워 지하철역 (도보 3분)', '시티 공항 리무진 (호텔 앞)', 'KTX 도심 터미널 (차량 10분)']
    };

    // 고객 후기 가상 데이터
    const mockReviews = [
        { id: 1, name: "김*영", rating: 5, date: "2025년 10월 20일", comment: "객실이 정말 깨끗하고 뷰가 환상적이었습니다. 직원분들도 친절하고 편의시설도 완벽했어요. 다음에도 꼭 다시 방문할 생각입니다." },
        { id: 2, name: "Lee**", rating: 4, date: "2025년 10월 18일", comment: "전반적으로 만족스러웠습니다. 다만, 체크인 시 약간의 대기 시간이 있었습니다. 그것만 제외하면 훌륭한 숙박이었습니다." },
    ];

    // "함께 둘러보기" 캐러셀용 객실 데이터 (현재 객실 제외)
    const relatedRooms = rooms.filter(r => r.id !== roomId);
    // ---

    // roomId에 해당하는 객실 데이터가 없을 경우 표시할 UI
    if (!room) {
         return (
            <Container sx={{ py: 8, textAlign: 'center' }}>
                <Typography variant="h4" gutterBottom>객실 정보를 찾을 수 없습니다.</Typography>
                <Button
                    variant="contained"
                    startIcon={<ArrowBackIcon />}
                    onClick={() => navigate('/rooms')} // 이전 페이지(객실 목록)로 이동
                >
                    객실 목록으로 돌아가기
                </Button>
            </Container>
        );
    }

    // 상세 편의시설 가상 데이터
    const amenities = {
        main: ['초고속 무료 Wi-Fi', '55인치 스마트 TV', '업무용 데스크', '개인 금고', '네스프레소 머신'],
        bathroom: ['독립형 욕조', '레인 샤워기', '고급 배스 어메니티', '헤어 드라이어', '배스 로브 및 슬리퍼']
    };

    // 공유하기 버튼 클릭 이벤트 핸들러
    const handleShare = async () => {
        // 공유할 데이터 설정
        const shareData = {
            title: `Dev Hotel - ${room.name}`, // 공유 시 표시될 제목
            text: room.desc, // 공유 시 표시될 내용
            url: window.location.href // 현재 페이지 URL
        };

        // 브라우저가 Web Share API를 지원하는 경우 (주로 모바일)
        if (navigator.share) {
            try {
                await navigator.share(shareData); // 시스템 공유 메뉴 호출
            } catch (err) {
                console.error('Share failed:', err); // 오류 처리
            }
        }
        // Web Share API 미지원 시 (주로 데스크탑) 클립보드 복사 시도
        else {
            try {
                // 임시 textarea를 생성하여 URL 복사
                const textArea = document.createElement('textarea');
                textArea.value = shareData.url;
                textArea.style.position = 'absolute';
                textArea.style.left = '-9999px'; // 화면 밖으로 숨김
                document.body.appendChild(textArea);
                textArea.select();
                document.execCommand('copy'); // 복사 실행
                document.body.removeChild(textArea); // 임시 요소 제거
                setShareFeedback('링크가 클립보드에 복사되었습니다!'); // 성공 메시지 표시
            } catch (err) {
                console.error('Clipboard copy failed:', err); // 오류 처리
                setShareFeedback('링크 복사에 실패했습니다.'); // 실패 메시지 표시
            }
            // 2초 후 메시지 자동으로 지우기
            setTimeout(() => setShareFeedback(''), 2000);
        }
    };

    // JSX 렌더링 시작
    return (
        // 전체 페이지 컨테이너 스타일 (배경 그라데이션, 상하 패딩)
        <Box sx={{ background: 'linear-gradient(to bottom, #f5f7fa, #e0e5ec)', py: { xs: 4, md: 8 } }}>
            {/* 컨텐츠 최대 너비 제한 컨테이너 */}
            <Container maxWidth="lg">
                {/* 메인 컨텐츠 영역 Paper (그림자, 둥근 모서리) */}
                <Paper elevation={6} sx={{ borderRadius: 4, overflow: 'hidden' }}>

                    {/* 상단 메인 이미지 및 오버레이 영역 */}
                    <Box sx={{ position: 'relative', height: { xs: 250, md: 400 } }}>
                        {/* 메인 이미지 */}
                        <Box
                            component="img"
                            src={room.image}
                            alt={room.name}
                            sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        {/* 하단 그라데이션 및 텍스트 오버레이 */}
                        <Box
                            sx={{
                                position: 'absolute', bottom: 0, left: 0, width: '100%',
                                background: 'linear-gradient(to top, rgba(0,0,0,0.6), transparent)',
                                p: { xs: 2, md: 3 }
                            }}
                        >
                            {/* 객실명 */}
                            <Typography variant="h3" component="h1" fontWeight="bold" color="white" fontFamily="'Playfair Display', serif">
                                {room.name}
                            </Typography>
                            {/* 평점 */}
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1 }}>
                                <Rating
                                    value={mockRating}
                                    precision={0.5}
                                    readOnly
                                    emptyIcon={<StarIcon style={{ opacity: 0.55, color: 'white' }} fontSize="inherit" />}
                                    sx={{ color: 'white' }}
                                />
                                <Typography color="white" fontWeight="bold">
                                    {mockRating}
                                </Typography>
                                <Typography color="white" sx={{ opacity: 0.8 }}>
                                    ({mockReviewCount}개 리뷰)
                                </Typography>
                            </Stack>
                        </Box>
                    </Box>

                    {/* 상세 정보 컨텐츠 영역 */}
                    <Box sx={{ p: { xs: 3, md: 5 } }}>

                        {/* 객실 핵심 정보 칩 + 혜택 뱃지 + 공유 버튼 */}
                        <Stack
                            direction="row"
                            spacing={{ xs: 1, sm: 2 }}
                            sx={{ color: 'text.secondary', mb: 1, flexWrap: 'wrap', alignItems: 'center' }}
                        >
                            <Chip icon={<SquareFootIcon />} label={`크기: ${size}`} variant="outlined" sx={{ mb: 1 }} />
                            <Chip icon={<PersonIcon />} label={`인원: ${occupancy}`} variant="outlined" sx={{ mb: 1 }} />
                            <Chip icon={<VisibilityIcon />} label={`전망: ${view}`} variant="outlined" sx={{ mb: 1 }} />
                            {/* 가상 혜택 뱃지 */}
                            {mockOffers.map((offer, index) => (
                                <Chip
                                    key={index}
                                    icon={offer.includes('조식') ? <BreakfastDiningIcon fontSize="small"/> : <CancelIcon fontSize="small"/>}
                                    label={offer}
                                    color={offer.includes('조식') ? "success" : "info"}
                                    size="small"
                                    variant="filled"
                                    sx={{ mb: 1, color: 'white', fontWeight: 'medium' }}
                                />
                            ))}
                            <Box sx={{ flexGrow: 1, minWidth: '10px' }} /> {/* 공간 채우기 */}
                            {/* 공유 버튼 */}
                            <Tooltip title="공유하기">
                                <IconButton aria-label="share" sx={{ mb: 1 }} onClick={handleShare}>
                                    <ShareIcon />
                                </IconButton>
                            </Tooltip>
                        </Stack>

                        {/* 공유 결과 피드백 메시지 */}
                        {shareFeedback && (
                            <Typography
                                variant="caption"
                                color="primary.main"
                                sx={{ display: 'block', mb: 2, textAlign: { xs: 'left', sm: 'right'} }}
                            >
                                {shareFeedback}
                            </Typography>
                        )}

                        {/* 기간 한정 혜택 Alert */}
                        <Alert severity="info" icon={<LocalOfferIcon fontSize="inherit" />} sx={{ mb: 4, '.MuiAlert-message': { flexGrow: 1 } }}>
                            <AlertTitle sx={{ fontWeight: 'bold' }}>기간 한정 특별 혜택</AlertTitle>
                            공식 홈페이지에서 예약 시, <strong>웰컴 드링크 2잔</strong>을 무료로 제공해 드립니다.
                        </Alert>

                        {/* 구분선 */}
                        <Divider sx={{ my: 4 }} />

                        {/* 객실 소개, 갤러리, 편의시설 섹션 */}
                        <Grid container spacing={5}>
                            <Grid item xs={12} md={12}>
                                {/* 객실 소개 */}
                                <Typography variant="h5" fontWeight="bold" gutterBottom> 객실 소개 </Typography>
                                <Typography variant="body1" color="text.secondary" sx={{ mb: 4, lineHeight: 1.8, fontSize: '1.1rem' }}> {room.desc} </Typography>

                                {/* 객실 갤러리 */}
                                <Box sx={{ mt: 5 }}>
                                    {/* 갤러리 제목 및 미디어 버튼 */}
                                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                                        <Typography variant="h5" fontWeight="bold" gutterBottom> 객실 갤러리 </Typography>
                                        <Stack direction="row" spacing={1}>
                                            {/* 미디어 버튼들 (기능은 없음) */}
                                            <Tooltip title="비디오 투어 (준비중)"><IconButton><VideocamIcon /></IconButton></Tooltip>
                                            <Tooltip title="360° 뷰 (준비중)"><IconButton><ViewInArIcon /></IconButton></Tooltip>
                                            <Tooltip title="평면도 (준비중)"><IconButton><MapIcon /></IconButton></Tooltip>
                                        </Stack>
                                    </Stack>
                                    {/* 갤러리 이미지 Grid */}
                                    <Grid container spacing={2} sx={{ mt: 1 }}>
                                        {miniGalleryImages.map((imgSrc, index) => (
                                            <Grid item xs={12} sm={4} key={index}>
                                                {/* 이미지 클릭 시 라이트박스 열기 */}
                                                <ButtonBase
                                                    onClick={() => handleOpenModal(imgSrc)}
                                                    sx={{ width: '100%', borderRadius: 2, overflow: 'hidden', display: 'block', textAlign: 'initial', '&:hover .gallery-image': { transform: 'scale(1.05)' } }}
                                                >
                                                    {/* 갤러리 이미지 */}
                                                    <Box
                                                        component="img"
                                                        className="gallery-image"
                                                        src={imgSrc} // 객실별 이미지 적용
                                                        alt={`${room.name} 갤러리 이미지 ${index + 1}`}
                                                        sx={{ width: '100%', height: 200, objectFit: 'cover', transition: 'transform 0.3s ease-in-out' }}
                                                    />
                                                </ButtonBase>
                                            </Grid>
                                        ))}
                                    </Grid>
                                </Box>

                                {/* 상세 편의시설 */}
                                <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ mt: 5 }}> 상세 편의시설 </Typography>
                                {/* 편의시설 목록 (2열 Grid) */}
                                <Grid container spacing={3} sx={{ mt: 1 }}>
                                    {/* 주요 시설 */}
                                    <Grid item xs={12} sm={6}>
                                        <Typography variant="h6" gutterBottom>주요 시설</Typography>
                                        <List dense>
                                            {amenities.main.map(item => (
                                                <ListItem key={item} disablePadding>
                                                    <ListItemIcon sx={{ minWidth: 36 }}>{getAmenityIcon(item)}</ListItemIcon>
                                                    <ListItemText primary={item} />
                                                </ListItem>
                                            ))}
                                        </List>
                                    </Grid>
                                    {/* 욕실 */}
                                    <Grid item xs={12} sm={6}>
                                        <Typography variant="h6" gutterBottom>욕실</Typography>
                                        <List dense>
                                            {amenities.bathroom.map(item => (
                                                <ListItem key={item} disablePadding>
                                                    <ListItemIcon sx={{ minWidth: 36 }}>{getAmenityIcon(item)}</ListItemIcon>
                                                    <ListItemText primary={item} />
                                                </ListItem>
                                            ))}
                                        </List>
                                    </Grid>
                                </Grid>
                            </Grid>
                        </Grid>

                        {/* 주변 정보 섹션 */}
                        <Divider sx={{ my: 5 }} />
                        <Box sx={{ mt: 5 }}>
                            <Typography variant="h5" fontWeight="bold" gutterBottom> 주변 정보 </Typography>
                            {/* 지도 이미지와 텍스트 목록 Grid */}
                            <Grid container spacing={3} sx={{ mt: 1, alignItems: 'center' }}>
                                {/* 지도 이미지 */}
                                <Grid item xs={12} md={7}>
                                    <Paper variant="outlined" sx={{ height: 250, borderRadius: 2, overflow: 'hidden', position: 'relative' }}>
                                        <Box component="img" src={mapImage} alt="호텔 주변 지도" sx={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
                                        <Box sx={{ position: 'absolute', top: 16, left: 16, bgcolor: 'white', p: 1, borderRadius: 1, boxShadow: 3 }}>
                                            <Typography variant="subtitle2" fontWeight="bold">Dev Hotel</Typography>
                                        </Box>
                                    </Paper>
                                </Grid>
                                {/* 주요 명소 및 교통 정보 목록 */}
                                <Grid item xs={12} md={5}>
                                    <Typography variant="h6" gutterBottom>주요 명소</Typography>
                                    <List dense>
                                        {nearby.attractions.map(item => (<ListItem key={item} disablePadding><ListItemIcon sx={{ minWidth: 32 }}><LocationOnIcon color="action" fontSize="small" /></ListItemIcon><ListItemText primary={item} /></ListItem>))}
                                    </List>
                                    <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>교통</Typography>
                                    <List dense>
                                        {nearby.transport.map(item => (<ListItem key={item} disablePadding><ListItemIcon sx={{ minWidth: 32 }}><TrainIcon color="action" fontSize="small" /></ListItemIcon><ListItemText primary={item} /></ListItem>))}
                                    </List>
                                </Grid>
                            </Grid>
                        </Box>

                        {/* 고객 후기 섹션 */}
                        <Divider sx={{ my: 5 }} />
                        <Box sx={{ mt: 5 }}>
                            <Typography variant="h5" fontWeight="bold" gutterBottom> 고객 후기 </Typography>
                            {/* 후기 목록 */}
                            <Stack spacing={3} sx={{ mt: 2 }}>
                                {mockReviews.map((review) => (
                                    <Paper key={review.id} variant="outlined" sx={{ p: 3, borderRadius: 2 }}>
                                        {/* 후기 작성자 정보 */}
                                        <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 1.5 }}>
                                            <Avatar sx={{ bgcolor: 'primary.main' }}>{review.name.charAt(0)}</Avatar>
                                            <Box sx={{ flexGrow: 1 }}>
                                                <Typography variant="subtitle1" fontWeight="bold">{review.name}</Typography>
                                                <Typography variant="caption" color="text.secondary">{review.date}</Typography>
                                            </Box>
                                            <Rating value={review.rating} readOnly precision={0.5} />
                                        </Stack>
                                        {/* 후기 내용 */}
                                        <Stack direction="row" spacing={1} sx={{ color: 'text.secondary' }}>
                                            <FormatQuoteIcon sx={{ transform: 'scaleX(-1)' }} />
                                            <Typography variant="body1" sx={{ fontStyle: 'italic' }}> {review.comment} </Typography>
                                            <FormatQuoteIcon sx={{ alignSelf: 'flex-end' }} />
                                        </Stack>
                                    </Paper>
                                ))}
                            </Stack>
                        </Box>

                        {/* 호텔 정책 섹션 (아코디언) */}
                        <Divider sx={{ my: 5 }} />
                        <Box sx={{ mt: 5 }}>
                            <Typography variant="h5" fontWeight="bold" gutterBottom> 호텔 정책 </Typography>
                            {/* 체크인/아웃 아코디언 */}
                            <Accordion sx={{ mt: 2 }}>
                                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                    <AccessTimeIcon sx={{ mr: 1, color: 'text.secondary' }} />
                                    <Typography fontWeight="medium">체크인 / 체크아웃</Typography>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <List dense>
                                        <ListItem><ListItemText primary="체크인" secondary="오후 3:00 이후" /></ListItem>
                                        <ListItem><ListItemText primary="체크아웃" secondary="오전 11:00 까지" /></ListItem>
                                    </List>
                                </AccordionDetails>
                            </Accordion>
                            {/* 주요 정책 아코디언 */}
                            <Accordion>
                                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                                    <PolicyIcon sx={{ mr: 1, color: 'text.secondary' }} />
                                    <Typography fontWeight="medium">주요 정책</Typography>
                                </AccordionSummary>
                                <AccordionDetails>
                                    <Typography variant="body2" sx={{ mb: 1 }}>- 모든 객실은 금연입니다. (위반 시 패널티 부과)</Typography>
                                    <Typography variant="body2" sx={{ mb: 1 }}>- 반려동물 동반 입실이 불가합니다.</Typography>
                                    <Typography variant="body2" sx={{ mb: 1 }}>- 미성년자는 보호자 동반 없이 투숙할 수 없습니다.</Typography>
                                </AccordionDetails>
                            </Accordion>
                        </Box>

                        {/* "함께 둘러보기" 캐러셀 섹션 */}
                        <Divider sx={{ my: 5 }} />
                        {/* 모바일 FAB 와 겹치지 않도록 하단 패딩 조정 */}
                        <Box sx={{ mt: 5, pb: isMobile ? 8 : 2 }}>
                            <Typography variant="h5" fontWeight="bold" gutterBottom> 함께 둘러보기 </Typography>
                            {/* 캐러셀 컴포넌트 렌더링 */}
                            <RelatedRoomsCarousel relatedRooms={relatedRooms} navigate={navigate} />
                        </Box>

                    </Box> {/* 메인 컨텐츠 영역 끝 */}
                </Paper> {/* 메인 Paper 끝 */}

                {/* 갤러리 이미지 라이트박스 Modal */}
                <Modal
                    open={modalOpen} // 열림 상태
                    onClose={handleCloseModal} // 닫기 핸들러
                    closeAfterTransition // 닫힐 때 애니메이션
                    sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }} // 중앙 정렬
                >
                    {/* Fade 애니메이션 */}
                    <Fade in={modalOpen}>
                        {/* Modal 컨텐츠 */}
                        <Box sx={{ position: 'relative', width: { xs: '90vw', md: '70vw' }, height: { xs: 'auto', md: '80vh' }, bgcolor: 'background.paper', boxShadow: 24, borderRadius: 2, outline: 'none' }}>
                            {/* 닫기 버튼 */}
                            <IconButton onClick={handleCloseModal} sx={{ position: 'absolute', top: 8, right: 8, zIndex: 10, bgcolor: 'rgba(255, 255, 255, 0.7)' }}>
                                <CloseIcon />
                            </IconButton>
                            {/* 선택된 이미지 */}
                            <Box component="img" src={selectedImage} alt="객실 갤러리 크게 보기" sx={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 2 }} />
                        </Box>
                    </Fade>
                </Modal>

                {/* 모바일용 플로팅 예약 버튼 (FAB) */}
                {isMobile && ( // isMobile이 true일 때만 렌더링
                    <Fab
                        color="primary" // 주 색상
                        aria-label="book now" // 접근성 레이블
                        sx={{ position: 'fixed', bottom: 16, right: 16 }} // 화면 오른쪽 하단 고정
                        onClick={() => navigate(`/booking?room=${room.id}`)} // 클릭 시 예약 페이지로 이동 (객실 ID 전달)
                    >
                        <BookOnlineIcon /> {/* 예약 아이콘 */}
                    </Fab>
                )}

            </Container> {/* 최대 너비 컨테이너 끝 */}
        </Box> // 전체 페이지 Box 끝
    );
}

// RoomDetail 컴포넌트 내보내기
export default RoomDetail;