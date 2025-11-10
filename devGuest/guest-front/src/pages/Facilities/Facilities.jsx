import React, { useState, useEffect, useRef } from 'react';
import {
    // 1. Material-UI 컴포넌트 import (상세 설명 생략)
    Box, Typography, Container, Grid, Button, CardMedia, Fade, Slide,
    useMediaQuery, Tabs, Tab, GlobalStyles, Skeleton
} from '@mui/material';
import { useTheme } from '@mui/material/styles'; // MUI 테마 접근
import { Link as RouterLink } from 'react-router-dom'; // 페이지 이동
import { useInView } from 'react-intersection-observer'; // 스크롤 애니메이션
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
// 2. 로컬 이미지 import (웹팩/Vite 설정에 따라 경로가 올바르게 처리되어야 함)
import spaImage from './Facilities-sub/images/spa-wab.PNG';

// 3. 아이콘 import
import PoolIcon from '@mui/icons-material/Pool';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import SpaIcon from '@mui/icons-material/Spa';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';

// 4. Ken Burns 애니메이션 (이미지가 서서히 확대/이동하는 효과)을 위한 GlobalStyles 정의
// `@keyframes` CSS 규칙을 전역 스타일로 주입합니다.
const kenBurnsAnimation = (
    <GlobalStyles styles={`@keyframes kenburns { 0% { transform: scale(1.0) translate(0, 0); } 100% { transform: scale(1.1) translate(-1%, 1%); } }`} />
);

// 5. 상단 배너 이미지 URL
const facilitiesBannerImg = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?q=80&w=2070&auto=format&fit=crop';

// 6. 각 부대시설에 대한 데이터 배열
// 각 시설의 제목, 아이콘, 설명, 이미지 경로(spaImage 포함), 상세 페이지 링크 정보를 담고 있습니다.
const facilitiesData = [
    { title: '루프탑 수영장', icon: <PoolIcon />, description: '도심 속 완벽한 휴식처, 스카이라인 파노라마와 함께 즐기는 여유로운 시간. 낮에는 활기찬 에너지를, 밤에는 로맨틱한 분위기를 선사하는 인피니티 풀에서 잊지 못할 추억을 만들어 보세요.', img: 'https://images.unsplash.com/photo-1571003123894-1f0594d2b5d9?q=80&w=1949&auto=format&fit=crop', link: '/facilities/swimming-pool' },
    { title: '피트니스 센터', icon: <FitnessCenterIcon />, description: '최신 테크노짐 장비와 쾌적한 환경에서 활기찬 하루를 위한 건강한 라이프스타일을 유지하세요. 전문 트레이너가 상주하여 개인 맞춤형 운동 프로그램을 제공합니다.', img: 'https://images.unsplash.com/photo-1530521954074-e64f6810b32d?q=80&w=2070&auto=format&fit=crop', link: '/facilities/fitness-center' },
    // 7. 로컬 이미지를 import한 변수(spaImage)를 사용합니다.
    { title: '스파 & 웰니스', icon: <SpaIcon />, description: '자연 친화적인 프리미엄 제품과 전문 테라피스트의 섬세한 손길로 몸과 마음에 깊은 평온과 재충전의 시간을 선사합니다. 일상의 스트레스에서 벗어나 온전한 휴식을 경험해 보세요.', img: spaImage, link: '/facilities/spa' },
    { title: '비즈니스 센터', icon: <BusinessCenterIcon />, description: '성공적인 비즈니스를 위한 완벽한 공간. 최첨단 화상 회의 시스템, 초고속 인터넷, 다양한 규모의 미팅룸을 갖추고 있어 모든 비즈니스 요구를 충족시킵니다.', img: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=2084&auto=format&fit=crop', link: '/facilities/business-center' },
];

// 8. 스크롤 시 화면에 나타날 때 페이드인 효과를 주는 재사용 컴포넌트
const FadeInWhenVisible = ({ children }) => {
    // 9. useInView 훅: 컴포넌트가 뷰포트에 10% 이상 보이면 inView가 true. triggerOnce: true로 한 번만 실행.
    const { ref, inView } = useInView({ triggerOnce: true, threshold: 0.1 });
    return (
        // 10. MUI Fade 컴포넌트: inView 상태에 따라 페이드인 애니메이션 적용
        <Fade in={inView} timeout={800}>
            {/* 11. 감시할 DOM 요소(Box)에 ref 연결 */}
            <Box ref={ref} sx={{ height: '100%' }}>
                {children}
            </Box>
        </Fade>
    );
};

// 12. [추가] 스켈레톤 로딩 컴포넌트: 데이터 로딩 중에 보여줄 UI 뼈대
const FacilitiesSkeleton = ({ isMobile }) => (
    <Container sx={{ py: { xs: 6, md: 10 } }}>
        {/* 13. isMobile 값에 따라 다른 스켈레톤 UI 렌더링 */}
        {isMobile ? (
            // 14. 모바일용 스켈레톤: 탭 영역, 제목, 설명, 이미지 순서
            <Box>
                <Skeleton variant="rectangular" width="100%" height={48} sx={{ borderRadius: 1 }}/> {/* 탭 스켈레톤 */}
                <Skeleton variant="text" sx={{ fontSize: '2rem', mt: 4, width: '50%' }} /> {/* 제목 스켈레톤 */}
                <Skeleton variant="text" sx={{ fontSize: '1rem' }} /> {/* 설명 스켈레톤 */}
                <Skeleton variant="text" sx={{ fontSize: '1rem', width: '80%' }} />
                <Skeleton variant="rectangular" width="100%" height={250} sx={{ mt: 2, borderRadius: 3 }}/> {/* 이미지 스켈레톤 */}
            </Box>
        ) : (
            // 15. 데스크탑용 스켈레톤: 왼쪽 메뉴 영역, 오른쪽 콘텐츠 영역
            <Grid container spacing={{ xs: 6, md: 8 }}>
                {/* 왼쪽 메뉴 스켈레톤 */}
                <Grid item xs={12} md={4}>
                    <Skeleton variant="text" width="80%" sx={{ fontSize: '2.5rem' }} /> {/* 메뉴 제목 스켈레톤 */}
                    <Skeleton variant="rectangular" width="100%" height={250} sx={{ mt: 3, borderRadius: 1 }}/> {/* 메뉴 버튼 영역 스켈레톤 */}
                </Grid>
                {/* 오른쪽 콘텐츠 스켈레톤 */}
                <Grid item xs={12} md={8}>
                    <Skeleton variant="text" width="60%" sx={{ fontSize: '3rem' }} /> {/* 콘텐츠 제목 스켈레톤 */}
                    <Skeleton variant="text" sx={{ mt: 2 }} /> {/* 콘텐츠 설명 스켈레톤 */}
                    <Skeleton variant="text" />
                    <Skeleton variant="text" sx={{ width: '80%' }} />
                    <Skeleton variant="rectangular" width="100%" height={400} sx={{ mt: 2, borderRadius: 3 }}/> {/* 콘텐츠 이미지 스켈레톤 */}
                </Grid>
            </Grid>
        )}
    </Container>
);

// 16. --- 메인 컴포넌트 (Facilities) ---
const Facilities = () => {
    // 17. --- 상태 관리 (useState) ---
    const [isLoading, setIsLoading] = useState(true); // 데이터 로딩 상태 (초기: 로딩 중)
    const [selectedFacility, setSelectedFacility] = useState(facilitiesData[0]); // 현재 선택된 시설 (초기: 첫 번째 시설)

    // 18. --- Ref 관리 (useRef) ---
    // 데스크탑용 수직 탭 버튼들의 DOM 참조를 저장할 배열 ref (인디케이터 위치 계산용)
    const tabRefs = useRef([]);
    // 데스크탑용 커스텀 인디케이터(수직 바)의 스타일 상태
    const [indicatorStyle, setIndicatorStyle] = useState({ top: 0, height: 0, opacity: 0 });

    // 19. --- MUI 훅 ---
    const theme = useTheme(); // 현재 테마 객체 가져오기
    // 화면 크기가 'md'(미디엄)보다 작으면 true (모바일/태블릿 여부 확인)
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));

    // 20. --- 데이터 로딩 시뮬레이션 (useEffect) ---
    useEffect(() => {
        // 1.5초 후 isLoading을 false로 변경 (실제로는 API 호출 완료 시점에 변경)
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 1500);
        // 컴포넌트 언마운트 시 타이머 제거 (클린업 함수)
        return () => clearTimeout(timer);
    }, []); // 빈 배열: 마운트 시 한 번만 실행

    // 21. --- 커스텀 인디케이터 위치 계산 (useEffect) ---
    // selectedFacility, isMobile, isLoading 상태가 변경될 때마다 실행
    useEffect(() => {
        // 로딩 완료 & 데스크탑 화면일 때만 계산
        if (!isLoading && !isMobile) {
            // 현재 선택된 시설의 인덱스 찾기
            const selectedIndex = facilitiesData.findIndex(f => f.title === selectedFacility.title);
            // 해당 인덱스의 버튼 DOM 요소 참조 가져오기
            const selectedTabRef = tabRefs.current[selectedIndex];
            // DOM 요소가 있으면 인디케이터 스타일 업데이트 (offsetTop, offsetHeight 사용)
            if (selectedTabRef) {
                setIndicatorStyle({
                    top: selectedTabRef.offsetTop, // 버튼 상단 위치
                    height: selectedTabRef.offsetHeight, // 버튼 높이
                    opacity: 1, // 보이게 설정
                });
            }
        }
    }, [selectedFacility, isMobile, isLoading]); // 의존성 배열

    // 22. --- 이벤트 핸들러 ---
    // 모바일용 Tabs 탭 변경 시 호출
    const handleTabChange = (event, newValue) => {
        // newValue(선택된 탭 인덱스)를 이용해 selectedFacility 상태 업데이트
        setSelectedFacility(facilitiesData[newValue]);
    };

    // 23. --- 로딩 상태 UI 렌더링 ---
    // isLoading이 true이면 스켈레톤 UI를 반환
    if (isLoading) {
        return (
            <Box>
                <Skeleton variant="rectangular" sx={{ height: { xs: '50vh', md: '60vh' } }} /> {/* 배너 스켈레톤 */}
                <FacilitiesSkeleton isMobile={isMobile} /> {/* 콘텐츠 스켈레톤 */}
            </Box>
        );
    }

    // 24. --- 메인 UI 렌더링 (로딩 완료 후) ---
    return (
        <Box sx={{ bgcolor: '#ffffff', overflowX: 'hidden' }}> {/* 가로 스크롤 방지 */}
            {kenBurnsAnimation} {/* Ken Burns 애니메이션 keyframes 전역 주입 */}
            {/* 24-1. 상단 배너 */}
            <Box sx={{
                height: { xs: '50vh', md: '60vh' }, // 반응형 높이
                color: 'white', position: 'relative',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                textAlign: 'center', overflow: 'hidden', zIndex: 0,
                // 어두운 오버레이 (가상 요소 ::after 사용)
                '&::after': { content: '""', position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0, 0, 0, 0.4)' }
            }}>
                {/* 배경 이미지 (Ken Burns 애니메이션 적용) */}
                <Box sx={{
                    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                    backgroundImage: `url(${facilitiesBannerImg})`,
                    backgroundSize: 'cover', backgroundPosition: 'center',
                    animation: 'kenburns 15s ease-out forwards', // 애니메이션 적용
                    zIndex: -1 // 오버레이 뒤로
                }} />
                {/* 배너 텍스트 */}
                <Box sx={{ zIndex: 1, px: 3 }}> {/* 오버레이 위로 */}
                    <Typography variant="h2" component="h1" fontWeight={700} sx={{ textShadow: '1px 1px 6px rgba(0,0,0,0.8)', fontSize: { xs: '2.25rem', sm: '3rem', md: '3.75rem' } }}>
                        Dev Hotel의 프리미엄 시설
                    </Typography>
                    <Typography variant="h6" component="p" sx={{ mt: 2, maxWidth: '800px', mx: 'auto', textShadow: '1px 1px 4px rgba(0,0,0,0.6)', fontSize: { xs: '1rem', md: '1.25rem' }, fontWeight: { xs: 300, md: 400 } }}>
                        모든 순간이 특별해지는 경험, 최고의 시설과 서비스로 고객님의 기대를 뛰어넘습니다.
                    </Typography>
                </Box>
            </Box>

            {/* 24-2. 메인 콘텐츠 (모바일/데스크탑 분기) */}
            <Container sx={{ py: { xs: 6, md: 10 } }}>
                {/* 스크롤 시 페이드인 */}
                <FadeInWhenVisible>
                    {/* isMobile 값에 따라 다른 레이아웃 렌더링 */}
                    {isMobile ? (
                        // --- 모바일 레이아웃 (Tabs) ---
                        <Box>
                            {/* MUI Tabs: value는 현재 선택된 탭의 인덱스 */}
                            <Tabs
                                value={facilitiesData.findIndex(f => f.title === selectedFacility.title)}
                                onChange={handleTabChange} // 탭 변경 핸들러
                                variant="scrollable" // 가로 스크롤 가능
                                scrollButtons="auto" // 스크롤 버튼 자동 표시
                                allowScrollButtonsMobile // 모바일에서도 스크롤 버튼
                                sx={{
                                    borderBottom: 1, borderColor: 'divider', // 하단 구분선
                                    '& .MuiTabs-indicator': { height: 3, borderRadius: '2px' } // 인디케이터 스타일
                                }}
                            >
                                {/* facilitiesData를 순회하며 Tab 생성 */}
                                {facilitiesData.map((facility) => (
                                    <Tab key={facility.title} icon={facility.icon} label={facility.title} sx={{ textTransform: 'none', fontSize: '1rem', fontWeight: 600 }} />
                                ))}
                            </Tabs>
                            {/* 선택된 탭의 콘텐츠 */}
                            <Box sx={{ pt: 4 }}>
                                {/* Slide 애니메이션: 탭 변경 시 아래에서 위로 */}
                                {/* key 속성 변경으로 애니메이션 재실행 */}
                                <Slide direction="up" timeout={400} in key={selectedFacility.title}>
                                    <Box>
                                        <Typography variant="h4" component="h3" fontWeight={700} gutterBottom>{selectedFacility.title}</Typography>
                                        <Typography variant="body1" color="text.secondary" sx={{ mb: 3, lineHeight: 1.8 }}>{selectedFacility.description}</Typography>
                                        {/* 시설 이미지 */}
                                        <CardMedia component="img" image={selectedFacility.img} alt={selectedFacility.title} sx={{ width: '100%', height: 250, borderRadius: '12px', boxShadow: 3, mb: 3 }} />
                                        {/* 상세 보기 버튼 */}
                                        <Button component={RouterLink} to={selectedFacility.link} variant="outlined" size="large" endIcon={<ArrowForwardIcon />}>자세히 보기</Button>
                                    </Box>
                                </Slide>
                            </Box>
                        </Box>
                    ) : (
                        // --- 데스크탑 레이아웃 (Grid) ---
                        <Grid container spacing={{ xs: 6, md: 8 }}>
                            {/* 왼쪽: 수직 버튼 메뉴 */}
                            <Grid item xs={12} md={4}>
                                <Box sx={{ position: 'relative' }}> {/* 인디케이터 기준점 */}
                                    <Typography variant="h4" component="h2" fontWeight={700} gutterBottom sx={{ fontFamily: "'Playfair Display', serif" }}>Our Facilities</Typography>
                                    <Box sx={{ mt: 3, position: 'relative' }}>
                                        {/* 커스텀 인디케이터 (수직 바) */}
                                        <Box sx={{
                                            position: 'absolute', left: 0,
                                            width: '4px', bgcolor: 'primary.main', borderRadius: '2px',
                                            transition: 'top 0.3s ease-in-out, height 0.3s ease-in-out', // 부드러운 이동
                                            ...indicatorStyle // 계산된 top, height, opacity 적용
                                        }} />
                                        {/* facilitiesData를 순회하며 수직 버튼 생성 */}
                                        {facilitiesData.map((facility, index) => (
                                            <Button
                                                key={facility.title}
                                                // ref 콜백: 버튼 DOM 요소를 tabRefs 배열에 저장
                                                ref={el => tabRefs.current[index] = el}
                                                fullWidth
                                                // 클릭 시 해당 시설로 상태 변경
                                                onClick={() => setSelectedFacility(facility)}
                                                startIcon={facility.icon}
                                                sx={{
                                                    justifyContent: 'flex-start', py: 1.5, mb: 1, fontSize: '1rem', transition: 'all 0.3s', textAlign: 'left', pl: 3,
                                                    // 선택된 버튼 스타일 조건부 적용
                                                    fontWeight: selectedFacility.title === facility.title ? 'bold' : 'normal',
                                                    color: selectedFacility.title === facility.title ? 'primary.main' : 'text.secondary',
                                                    backgroundColor: selectedFacility.title === facility.title ? 'action.hover' : 'transparent',
                                                    '&:hover': { backgroundColor: 'action.hover' } // 호버 효과
                                                }}
                                            >
                                                {facility.title}
                                            </Button>
                                        ))}
                                    </Box>
                                </Box>
                            </Grid>
                            {/* 오른쪽: 선택된 시설 콘텐츠 */}
                            <Grid item xs={12} md={8}>
                                {/* Slide + Fade 애니메이션 (key 변경으로 재실행) */}
                                <Slide direction="left" in timeout={400} key={selectedFacility.title}>
                                    <Fade in timeout={600}>
                                        <Box>
                                            <Typography variant="h3" component="h3" fontWeight={700} gutterBottom>{selectedFacility.title}</Typography>
                                            <Typography variant="body1" color="text.secondary" sx={{ mb: 3, lineHeight: 1.8, fontSize: '1.1rem' }}>{selectedFacility.description}</Typography>
                                            {/* 이미지 (호버 시 확대 효과) */}
                                            <Box sx={{ overflow: 'hidden', borderRadius: '12px', boxShadow: 3, mb: 3 }}>
                                                <CardMedia component="img" image={selectedFacility.img} alt={selectedFacility.title} sx={{ width: '100%', height: { xs: 250, sm: 350, md: 400 }, transition: 'transform 0.4s ease', '&:hover': { transform: 'scale(1.05)' } }} />
                                            </Box>
                                            {/* 상세 보기 버튼 */}
                                            <Button component={RouterLink} to={selectedFacility.link} variant="outlined" size="large" endIcon={<ArrowForwardIcon />}>자세히 보기</Button>
                                        </Box>
                                    </Fade>
                                </Slide>
                            </Grid>
                        </Grid>
                    )}
                </FadeInWhenVisible>
            </Container>
        </Box>
    );
};

// 25. Facilities 컴포넌트를 내보냅니다.
export default Facilities;