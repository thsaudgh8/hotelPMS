import React, { useState, useRef, useCallback } from 'react';
import {
    // 1. MUI (Material-UI) 컴포넌트들
    AppBar, Toolbar, Typography, Button, IconButton, Drawer,
    List, ListItem, ListItemText, ListItemIcon, Box, Divider, Popover, Grid,
    useTheme, Grow, MenuItem, Avatar, useScrollTrigger, Collapse, ListItemButton,
    Slide, Menu
} from '@mui/material';
import { ThemeProvider, createTheme } from '@mui/material/styles'; // MUI 테마 관련
import { NavLink as RouterNavLink, useNavigate } from 'react-router-dom'; // 리액트 라우터 (페이지 이동)
import { useAuth } from '../contexts/AuthContext'; // 2. 인증 컨텍스트 (로그인 상태 관리)
import { keyframes } from '@mui/system'; // MUI에서 CSS keyframes를 만들기 위한 유틸리티
import { motion, useScroll, useSpring } from 'framer-motion'; // 3. Framer Motion (애니메이션 라이브러리)

// 4. MUI 아이콘들
import {
    Menu as MenuIcon, Close as CloseIcon, RoomService as RoomServiceIcon,
    RestaurantMenu as RestaurantMenuIcon, Pool as PoolIcon, FitnessCenter as FitnessCenterIcon,
    BookOnline as BookOnlineIcon, Login as LoginIcon, Logout as LogoutIcon, Hotel as HotelIcon,
    Instagram as InstagramIcon, Facebook as FacebookIcon, YouTube as YouTubeIcon,
    ExpandLess, ExpandMore, Spa as SpaIcon, BusinessCenter as BusinessCenterIcon,
    Info as InfoIcon, Category as CategoryIcon, Chat as ChatIcon, Place as PlaceIcon,
    AccountCircle, AdminPanelSettings // ✨ 1. (주석) 마이페이지/관리자 아이콘
} from '@mui/icons-material';

//--- 5. Keyframes 및 테마 설정 ---//

// '예약' 버튼을 위한 'pulse' (두근거림) 애니메이션 정의
const pulse = keyframes`
  0% { transform: scale(1); box-shadow: 0 4px 15px rgba(212, 175, 55, 0.2); }
  50% { transform: scale(1.05); box-shadow: 0 4px 25px rgba(212, 175, 55, 0.4); }
  100% { transform: scale(1); box-shadow: 0 4px 15px rgba(212, 175, 55, 0.2); }
`;
// 메가 메뉴의 카테고리 밑줄 애니메이션
const drawLine = keyframes`
  from { width: 0%; }
  to { width: 100%; }
`;

// 6. MUI 커스텀 테마 생성
// 앱 전체의 디자인 일관성(색상, 폰트 등)을 위해 테마를 정의합니다.
const hotelTheme = createTheme({
    palette: { // 색상 팔레트
        primary: { main: '#2C3E50' }, // 메인 색상 (네이비)
        secondary: { main: '#D4AF37' }, // 강조 색상 (골드)
        background: { default: '#ECF0F1' }, // 기본 배경색
        text: {
            primary: '#34495E', // 기본 텍스트
            secondary: '#7F8C8D' // 보조 텍스트
        },
    },
    typography: { // 폰트 설정
        fontFamily: '"Montserrat", "Noto Sans KR", sans-serif', // 기본 폰트 (영문, 한글)
        h6: { // h6 (로고 등에 사용될) 폰트
            fontFamily: '"Cormorant Garamond", serif', // 고급스러운 세리프체
            fontWeight: 700
        },
        button: { // 버튼 폰트
            fontWeight: 700
        },
    },
    components: { // 7. 개별 컴포넌트의 기본 스타일 및 동작 오버라이드
        MuiButtonBase: { // 모든 버튼형 컴포넌트 (Button, IconButton 등)
            defaultProps: {
                disableRipple: true, // 물결 효과(ripple) 비활성화
            },
            styleOverrides: {
                root: ({ theme }) => ({
                    // 키보드 포커스 시(접근성) 보이는 아웃라인 스타일
                    '&:focus-visible': {
                        outline: `2px solid ${theme.palette.secondary.main}`,
                        outlineOffset: '2px',
                        borderRadius: '4px'
                    }
                })
            }
        }
    }
});

//--- 8. 메뉴 데이터 ---//
// 네비게이션 메뉴 데이터를 객체로 분리하여 관리 (유지보수 용이)
const menuData = {
    '호텔 소개': [
        { text: '객실 소개', to: '/rooms', icon: <RoomServiceIcon />, desc: '편안하고 아늑한 객실을 만나보세요.' },
        { text: '다이닝', to: '/dining', icon: <RestaurantMenuIcon />, desc: '최고의 셰프가 선사하는 미식의 향연.' },
    ],
    '부대시설': [
        { text: '루프탑 수영장', to: '/facilities/swimming-pool', icon: <PoolIcon />, desc: '도심 속에서 즐기는 완벽한 휴식.' },
        { text: '피트니스 센터', to: '/facilities/fitness-center', icon: <FitnessCenterIcon />, desc: '최신 기구로 활력을 되찾으세요.' },
        { text: '스파 & 웰니스', to: '/facilities/spa', icon: <SpaIcon />, desc: '몸과 마음의 진정한 힐링을 경험하세요.' },
        { text: '비즈니스 센터', to: '/facilities/business-center', icon: <BusinessCenterIcon />, desc: '성공적인 비즈니스를 위한 최적의 공간.' },
    ],
    '게시글': [
        { text: '고객 후기', to: '/reviews', icon: <BookOnlineIcon />, desc: '생생한 이용 후기를 확인해보세요.' },
        { text: '자주 묻는 질문', to: '/faq', icon: <RoomServiceIcon />, desc: '궁금한 점을 빠르게 해결하세요.' },
    ],
    '오시는 길': [
        { text: '교통 안내', to: '/directions', icon: <PlaceIcon />, desc: '호텔까지 가장 편하게 오는 방법.' },
    ],
};
// 메가 메뉴에서 각 카테고리명 옆에 표시할 아이콘
const categoryIcons = {
    '호텔 소개': <InfoIcon color="secondary" />,
    '부대시설': <CategoryIcon color="secondary" />,
    '게시글': <ChatIcon color="secondary" />,
    '오시는 길': <PlaceIcon color="secondary" />,
};

//--- 9. 자식 컴포넌트 ---//

/**
 * 9-1. 스크롤 진행 상태를 보여주는 프로그레스 바 (Framer Motion)
 */
const ScrollProgressBar = () => {
    // useScroll: 현재 스크롤 위치를 감지 (scrollYProgress는 0~1 사이 값)
    const { scrollYProgress } = useScroll();
    
    // useSpring: 스크롤 값을 부드러운 애니메이션(스프링 효과) 값으로 변환
    const scaleX = useSpring(scrollYProgress, {
        stiffness: 100, // 탄성
        damping: 30, // 감쇠 (진동)
        restDelta: 0.001
    });

    // motion.div: 애니메이션이 적용될 DOM 요소
    return (
        <motion.div
            style={{
                position: 'fixed', // 화면 상단에 고정
                top: 0, left: 0, right: 0,
                height: '4px', // 높이
                background: hotelTheme.palette.secondary.main, // 배경색 (골드)
                transformOrigin: '0%', // 변형 기준점 (왼쪽부터 채워짐)
                zIndex: 2000, // 가장 위에 보이도록
                scaleX // useSpring으로 계산된 X축 스케일 값 적용
            }}
        />
    );
};

/**
 * 9-2. 메가 메뉴(Popover) 내부에 표시될 개별 메뉴 아이템
 */
const MegaMenuItem = ({ item, delay, onClick }) => {
    const theme = useTheme(); // 현재 테마에 접근
    return (
        // Grow: MUI의 등장 애니메이션 (delay로 순차적 등장)
        <Grow in={true} style={{ transitionDelay: `${delay}ms` }}>
            <MenuItem
                component={RouterNavLink} // react-router-dom의 NavLink로 작동
                to={item.to} // 이동할 경로
                onClick={onClick} // 클릭 시 (메가 메뉴 닫기 등) 실행될 함수
                sx={{
                    p: 1.5, borderRadius: 1.5, display: 'flex', alignItems: 'center',
                    position: 'relative', overflow: 'hidden',
                    transition: 'background-color 0.2s ease-in-out, transform 0.2s ease-in-out',
                    
                    // 10. CSS 'sx' prop을 사용한 고급 스타일링
                    // '&:hover': 마우스 올렸을 때
                    '&:hover': {
                        backgroundColor: theme.palette.action.hover, // 배경색 변경
                        transform: 'translateX(5px)', // 오른쪽으로 살짝 이동
                        
                        // '&::before': 가상 요소 (왼쪽 금색 바)
                        '&::before': {
                            content: '""', position: 'absolute', left: 0,
                            top: '20%', height: '60%', width: '4px',
                            backgroundColor: 'secondary.main', borderRadius: '0 4px 4px 0',
                        },
                        
                        // '.item-desc': 설명 텍스트
                        '& .item-desc': {
                            maxHeight: '40px', opacity: 1, mt: '2px' // 숨겨져 있던 설명이 나타남
                        }
                    },
                    // '&.active': 현재 페이지일 때 (NavLink의 기능)
                    '&.active': {
                        backgroundColor: theme.palette.secondary.main + '20' // 골드 배경색 (투명도 20%)
                    },
                }}
            >
                <ListItemIcon sx={{ color: 'primary.main', mr: 1.5, alignSelf: 'flex-start', mt: '4px' }}>{item.icon}</ListItemIcon>
                <Box>
                    <Typography variant="body1" sx={{ fontWeight: 600, color: 'text.primary' }}>{item.text}</Typography>
                    {/* 설명 텍스트 (기본: 숨겨짐, hover: 보임) */}
                    <Typography 
                        className="item-desc" 
                        variant="body2" 
                        sx={{ 
                            color: 'text.secondary', lineHeight: 1.4, 
                            maxHeight: 0, opacity: 0, // 11. maxHeight와 opacity를 이용한 숨김 처리 (애니메이션 가능)
                            overflow: 'hidden', 
                            transition: 'max-height 0.3s ease-out, opacity 0.3s ease-out, margin-top 0.3s ease-out' 
                        }}>
                        {item.desc}
                    </Typography>
                </Box>
            </MenuItem>
        </Grow>
    );
};

//--- 12. 메인 Navbar 컴포넌트 ---//
const NavbarComponent = () => {
    // 13. React Hooks: State (컴포넌트의 상태 관리)
    const [drawerOpen, setDrawerOpen] = useState(false); // 모바일용 서랍(Drawer) 메뉴 열림 상태
    const [menuPopoverAnchor, setMenuPopoverAnchor] = useState(null); // 데스크탑용 메가 메뉴(Popover)의 기준점
    const [openCategory, setOpenCategory] = useState(null); // 모바일 서랍 내의 하위 메뉴 열림 상태
    const [spotlightStyle, setSpotlightStyle] = useState({ opacity: 0 }); // 데스크탑 메뉴 호버 시 스포트라이트 효과 스타일
    const [userMenuAnchor, setUserMenuAnchor] = useState(null); // 사용자 메뉴(프로필) 기준점

    // 14. React Hooks: Ref (DOM 요소나 특정 값을 참조)
    const menuContainerRef = useRef(null); // 데스크탑 메뉴 컨테이너
    const appBarRef = useRef(null); // AppBar(네비게이션 바) 자체를 참조 (Popover 기준점으로 사용)
    const popoverTimeout = useRef(null); // 메가 메뉴가 닫힐 때 사용할 타이머 ID

    // 15. 기타 Hooks
    const theme = useTheme(); // 커스텀 테마 사용
    const navigate = useNavigate(); // 페이지 이동 함수
    const { isAuthenticated, isAdmin, user, logout } = useAuth(); // 인증 컨텍스트에서 로그인 정보 가져오기

    // 16. MUI Hooks: useScrollTrigger
    // 스크롤 이벤트를 감지하여 네비게이션 바 스타일을 변경 (배경색, 그림자 등)
    const trigger = useScrollTrigger({ 
        disableHysteresis: true, // 스크롤 방향 변경 시 지연 없음
        threshold: 0, // 0px만 스크롤해도 trigger가 true가 됨
    });

    // 17. 이벤트 핸들러 (useCallback으로 최적화)
    // useCallback: 함수를 메모리제이션(저장)하여 불필요한 재생성을 막습니다. (주로 자식 컴포넌트에 prop으로 넘길 때 사용)
    const handleDrawerToggle = useCallback(() => setDrawerOpen(prev => !prev), []); // 모바일 서랍 토글
    const handleLogout = useCallback(() => { logout(); navigate('/'); handleUserMenuClose(); }, [logout, navigate]); // 로그아웃
    
    // 메가 메뉴 열기 (마우스가 AppBar에 진입 시)
    const handlePopoverOpen = useCallback(() => { 
        clearTimeout(popoverTimeout.current); // 닫기 타이머가 있다면 취소
        setMenuPopoverAnchor(appBarRef.current); // AppBar를 기준점으로 Popover 열기
    }, []);
    // 메가 메뉴 닫기 (마우스가 AppBar 및 Popover에서 벗어날 때)
    const handlePopoverClose = useCallback(() => { 
        // 0.3초 지연: 마우스가 메뉴와 Popover 사이를 이동할 때 닫히지 않도록 방지
        popoverTimeout.current = setTimeout(() => { 
            setMenuPopoverAnchor(null); 
        }, 300); 
    }, []);
    
    const handleUserMenuOpen = (event) => { setUserMenuAnchor(event.currentTarget); }; // 유저 메뉴 열기
    const handleUserMenuClose = () => { setUserMenuAnchor(null); }; // 유저 메뉴 닫기

    // 데스크탑 메뉴 호버 시 스포트라이트 효과
    const handleMenuHover = useCallback((event) => {
        if (event.currentTarget && menuContainerRef.current) {
            const { offsetLeft, offsetWidth } = event.currentTarget; // 호버된 버튼의 위치와 너비
            setSpotlightStyle({ 
                opacity: 1, 
                left: offsetLeft, 
                width: offsetWidth, 
                transition: 'all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1)' 
            });
        }
    }, []);
    // 메뉴 컨테이너에서 마우스가 벗어날 때 스포트라이트 숨김
    const handleMenuLeave = useCallback(() => setSpotlightStyle(prev => ({ ...prev, opacity: 0, transition: 'opacity 0.2s linear' })), []);

    // 18. 모바일용 서랍(Drawer) 메뉴의 JSX
    const drawer = (
        <Box
            sx={{
                width: 250, // 너비
                height: '100%',
                color: 'white',
                backgroundImage: 'url(https://images.unsplash.com/photo-1562778612-e1e073d3539e?auto=format&fit=crop&w=600)', // 배경 이미지
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                position: 'relative',
            }}
            role="presentation" // 스크린리더를 위한 역할
        >
            {/* 배경 이미지 위에 어두운 오버레이 + 블러 효과 */}
            <Box sx={{
                position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
                backgroundColor: 'rgba(44, 62, 80, 0.8)', // 어두운 네이비 (투명)
                backdropFilter: 'blur(4px)', // 뒷 배경 흐리게
            }} />
            <Box sx={{ position: 'relative', height: '100%', display: 'flex', flexDirection: 'column' }}>
                {/* 상단: 로고 또는 사용자 정보 */}
                <Box sx={{ p: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    {isAuthenticated ? ( // 19. 로그인 상태에 따른 조건부 렌더링
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                            <Avatar sx={{ bgcolor: 'secondary.main', color: 'primary.main' }}>{user?.name?.charAt(0)}</Avatar>
                            <Typography fontWeight="bold">{user?.name}님</Typography>
                        </Box>
                    ) : (
                        <Typography variant="h6" sx={{ fontFamily: '"Cormorant Garamond", serif' }}>Dev Hotel</Typography>
                    )}
                    <IconButton onClick={handleDrawerToggle} sx={{ color: 'white' }}><CloseIcon /></IconButton>
                </Box>
                {/* '객실 예약' 버튼 */}
                <Box sx={{ px: 3, my: 1 }}>
                    <Button fullWidth variant="contained" color="secondary" startIcon={<BookOnlineIcon />} onClick={() => { navigate('/booking'); handleDrawerToggle(); }} sx={{ color: 'primary.main', py: 1.5, borderRadius: 2 }}>
                        객실 예약
                    </Button>
                </Box>
                <Divider sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', mx: 3 }} />
                
                {/* 20. 메뉴 리스트 (Collapsible) */}
                <List sx={{ p: 2, overflowY: 'auto', flexGrow: 1 }}>
                    {/* menuData를 순회하며 카테고리 생성 */}
                    {Object.entries(menuData).map(([category, items], index) => (
                        <Slide direction="right" in={drawerOpen} key={category} style={{ transitionDelay: `${index * 50}ms` }}>
                            <Box>
                                {/* 카테고리명 (클릭 시 하위 메뉴 열기/닫기) */}
                                <ListItemButton onClick={() => setOpenCategory(openCategory === category ? null : category)} sx={{ borderRadius: 2 }}>
                                    <ListItemText primary={category} primaryTypographyProps={{ fontWeight: 'bold', fontSize: '1rem', color: 'rgba(255, 255, 255, 0.8)' }} />
                                    {/* 열림/닫힘 아이콘 (ExpandLess/ExpandMore) */}
                                    {openCategory === category ? <ExpandLess /> : <ExpandMore />}
                                </ListItemButton>
                                {/* 21. Collapse: MUI의 접기/펴기 애니메이션 컴포넌트 */}
                                <Collapse in={openCategory === category} timeout="auto" unmountOnExit>
                                    <List component="div" disablePadding sx={{ pl: 2, py: 1 }}>
                                        {/* 하위 메뉴 아이템들 */}
                                        {items.map(item => (
                                            <ListItemButton 
                                                key={item.text} 
                                                component={RouterNavLink} // NavLink로 작동
                                                to={item.to} 
                                                onClick={handleDrawerToggle} // 클릭 시 서랍 닫기
                                                sx={{ borderRadius: 2, py: 1, '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' }, '&.active': { backgroundColor: 'secondary.main', color: 'white', '& .MuiListItemIcon-root': { color: 'black' } } }}
                                            >
                                                <ListItemIcon sx={{ color: 'rgba(255, 255, 255, 0.7)' }}>{item.icon}</ListItemIcon>
                                                <ListItemText primary={item.text} primaryTypographyProps={{ fontSize: '0.9rem' }} />
                                            </ListItemButton>
                                        ))}
                                    </List>
                                </Collapse>
                            </Box>
                        </Slide>
                    ))}
                </List>
                
                <Divider sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', mx: 3 }} />
                
                {/* 22. 하단: 인증 (로그인/로그아웃) 및 SNS 링크 */}
                <Box sx={{ p: 2 }}>
                    {isAuthenticated ? (
                        // ✨ 2. (주석) 로그인 시: 마이페이지, 관리자 패널(관리자일 경우), 로그아웃
                        <>
                            <ListItemButton component={RouterNavLink} to="/mypage" onClick={handleDrawerToggle} sx={{ borderRadius: 2, '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' }, '&.active': { backgroundColor: 'secondary.main', color: 'white', '& .MuiListItemIcon-root': { color: 'black' } } }}>
                                <ListItemIcon sx={{ color: 'rgba(255, 255, 255, 0.7)' }}><AccountCircle /></ListItemIcon>
                                <ListItemText primary="마이페이지" />
                            </ListItemButton>
                            
                            {/* 23. 관리자(admin)일 경우에만 '관리자 패널' 메뉴를 보여줌 */}
                            {isAdmin && (
                                <ListItemButton component={RouterNavLink} to="/admin" onClick={handleDrawerToggle} sx={{ borderRadius: 2, '&:hover': { backgroundColor: 'rgba(255, 255, 255, 0.1)' }, '&.active': { backgroundColor: 'secondary.main', color: 'white', '& .MuiListItemIcon-root': { color: 'black' } } }}>
                                    <ListItemIcon sx={{ color: 'rgba(255, 255, 255, 0.7)' }}><AdminPanelSettings /></ListItemIcon>
                                    <ListItemText primary="관리자 패널" />
                                </ListItemButton>
                            )}

                            <ListItemButton onClick={() => { handleLogout(); handleDrawerToggle(); }} sx={{ borderRadius: 2 }}>
                                <ListItemIcon sx={{ color: 'rgba(255, 255, 255, 0.7)' }}><LogoutIcon /></ListItemIcon>
                                <ListItemText primary="로그아웃" />
                            </ListItemButton>
                        </>
                    ) : (
                        // 로그아웃 시: 로그인 메뉴
                        <ListItemButton component={RouterNavLink} to="/login" onClick={handleDrawerToggle} sx={{ borderRadius: 2 }}>
                            <ListItemIcon sx={{ color: 'rgba(255, 255, 255, 0.7)' }}><LoginIcon /></ListItemIcon>
                            <ListItemText primary="로그인" />
                        </ListItemButton>
                    )}
                    {/* SNS 아이콘 */}
                    <Box sx={{ mt: 2, textAlign: 'center' }}>
                        <IconButton size="small" component="a" href="https://www.instagram.com/" target="_blank" sx={{ color: 'white' }}><InstagramIcon /></IconButton>
                        <IconButton size="small" component="a" href="https://www.facebook.com/" target="_blank" sx={{ color: 'white' }}><FacebookIcon /></IconButton>
                        <IconButton size="small" component="a" href="https://www.youtube.com/" target="_blank" sx={{ color: 'white' }}><YouTubeIcon /></IconButton>
                    </Box>
                </Box>
            </Box>
        </Box>
    );

    // 24. NavbarComponent의 최종 반환 JSX
    return (
        <>
            {/* 9-1에서 만든 스크롤 프로그레스 바 컴포넌트 */}
            <ScrollProgressBar /> 
            
            {/* 25. AppBar: 메인 네비게이션 바 */}
            <AppBar
                ref={appBarRef} // Popover 기준점을 위해 ref 연결
                position="sticky" // 스크롤 시 상단에 고정
                elevation={0} // 기본 그림자 제거
                sx={{
                    // 26. 스크롤 상태(trigger)에 따른 동적 스타일링
                    background: trigger ? 'rgba(255, 255, 255, 0.6)' : 'transparent', // 스크롤 시: 반투명 흰색, 아닐 시: 투명
                    backdropFilter: trigger ? 'blur(12px)' : 'none', // 스크롤 시: 블러 효과
                    boxShadow: trigger ? '0 2px 10px rgba(0,0,0,0.1)' : 'none', // 스크롤 시: 그림자
                    borderBottom: trigger ? `1px solid rgba(200, 200, 200, 0.3)` : 'none',
                    transition: 'all 0.3s ease-in-out', // 부드러운 스타일 변경
                    minHeight: 60,
                    color: 'text.primary', // 텍스트 색상 (테마)
                }}
            >
                <Toolbar sx={{ justifyContent: 'space-between' }}>
                    {/* 로고 (클릭 시 홈으로) */}
                    <Typography variant="h6" component={RouterNavLink} to="/" sx={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: 1, '&:hover .logo-icon': { transform: 'rotateY(180deg)' } }}>
                        <HotelIcon className="logo-icon" sx={{ transition: 'transform 0.6s cubic-bezier(0.68, -0.55, 0.27, 1.55)' }} />
                        Dev Hotel
                    </Typography>

                    {/* 27. 데스크탑용 메뉴 (lg 사이즈 이상에서만 보임) */}
                    <Box 
                        ref={menuContainerRef} 
                        onMouseLeave={handleMenuLeave} // 마우스가 메뉴 영역을 떠나면 스포트라이트 끔
                        sx={{ 
                            flexGrow: 1, 
                            display: { xs: 'none', lg: 'flex' }, // 28. 반응형: xs(모바일)에선 숨김, lg(데스크탑)에선 보임
                            justifyContent: 'center', 
                            position: 'relative' 
                        }}
                    >
                        {/* 스포트라이트 효과 (움직이는 배경) */}
                        <Box sx={{ position: 'absolute', height: '60%', top: '20%', background: `linear-gradient(90deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 50%, ${theme.palette.primary.dark} 100%)`, boxShadow: `0 0 8px ${theme.palette.primary.light}`, borderRadius: '20px', zIndex: 0, ...spotlightStyle }} />
                        
                        {/* 메뉴 버튼들 (메가 메뉴 트리거) */}
                        <Box 
                            onMouseEnter={handlePopoverOpen} // 마우스 진입 시 메가 메뉴 열기
                            onMouseLeave={handlePopoverClose} // 마우스 이탈 시 메가 메뉴 닫기 (지연 있음)
                            sx={{ display: 'flex', zIndex: 1 }}
                        >
                            {Object.keys(menuData).map(category => (
                                <Button 
                                    key={category} 
                                    onMouseEnter={handleMenuHover} // 마우스 호버 시 스포트라이트 위치 이동
                                    sx={{ color: 'text.primary', mx: 1, py: 1, borderRadius: '20px', transition: 'color 0.3s ease', '&:hover': { color: 'white' } }}
                                >
                                    {category}
                                </Button>
                            ))}
                        </Box>
                    </Box>

                    {/* 29. 데스크탑용 오른쪽 영역 (예약, 로그인/프로필) */}
                    <Box sx={{ display: { xs: 'none', lg: 'flex' }, alignItems: 'center' }}>
                        
                        {/* '예약' 버튼 (pulse 애니메이션 적용) */}
                        <Button variant="contained" startIcon={<BookOnlineIcon sx={{ transition: 'transform 0.3s ease' }} />} component={RouterNavLink} to="/booking" sx={{ bgcolor: 'secondary.main', color: 'primary.main', borderRadius: 50, px: 3, mx: 2, animation: `${pulse} 2.5s infinite`, '&:hover': { bgcolor: theme.palette.secondary.dark, transform: 'scale(1.03)', animation: 'none', '& .MuiButton-startIcon svg': { transform: 'rotate(10deg) scale(1.1)' } } }}>
                            예약
                        </Button>
                        
                        {/* 30. 로그인 상태에 따른 프로필 메뉴 / 로그인 버튼 */}
                        {isAuthenticated ? (
                            <>
                                {/* 프로필 버튼 (클릭 시 유저 메뉴 열림) */}
                                <Button onClick={handleUserMenuOpen} sx={{ ml: 1, color: 'text.primary', textTransform: 'none', borderRadius: 50 }}>
                                    <Avatar sx={{ width: 32, height: 32, mr: 1, bgcolor: 'primary.main' }} alt={user?.name}>{user?.name?.charAt(0)}</Avatar>
                                    {user?.name}
                                </Button>
                                {/* 31. 유저 메뉴 (MUI Menu) */}
                                <Menu
                                    anchorEl={userMenuAnchor} // 기준점
                                    open={Boolean(userMenuAnchor)} // 열림 상태
                                    onClose={handleUserMenuClose} // 닫기 핸들러
                                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                                    PaperProps={{ // 메뉴 스타일
                                        elevation: 0,
                                        sx: {
                                            overflow: 'visible',
                                            filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.15))',
                                            mt: 1.5,
                                            '& .MuiAvatar-root': { width: 32, height: 32, ml: -0.5, mr: 1, },
                                            // 32. CSS 가상 요소를 사용한 꼬리표(화살표) 만들기
                                            '&:before': { content: '""', display: 'block', position: 'absolute', top: 0, right: 14, width: 10, height: 10, bgcolor: 'background.paper', transform: 'translateY(-50%) rotate(45deg)', zIndex: 0, },
                                        },
                                    }}
                                >
                                    <MenuItem onClick={handleUserMenuClose} component={RouterNavLink} to="/mypage">마이페이지</MenuItem>
                                    {isAdmin && <MenuItem onClick={handleUserMenuClose} component={RouterNavLink} to="/admin">관리자 패널</MenuItem>}
                                    <Divider />
                                    <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
                                        <ListItemIcon sx={{ color: 'error.main' }}><LogoutIcon fontSize="small" /></ListItemIcon>
                                        로그아웃
                                    </MenuItem>
                                </Menu>
                            </>
                        ) : (
                            // 로그인 안 했을 때 '로그인' 버튼
                            <Button variant="outlined" component={RouterNavLink} to="/login" startIcon={<LoginIcon />} sx={{ borderColor: 'primary.main', color: 'primary.main', borderRadius: 50, '&:hover': { borderColor: 'primary.dark', backgroundColor: 'rgba(0,0,0,0.04)' } }}>
                                로그인
                            </Button>
                        )}
                    </Box>

                    {/* 33. 모바일용 햄버거 메뉴 아이콘 (lg 사이즈 미만에서만 보임) */}
                    <IconButton color="inherit" onClick={handleDrawerToggle} sx={{ display: { lg: 'none' } }}>
                        <MenuIcon />
                    </IconButton>
                </Toolbar>
            </AppBar>

            {/* 34. 모바일 서랍 컴포넌트 */}
            <Drawer anchor="right" open={drawerOpen} onClose={handleDrawerToggle}>{drawer}</Drawer>

            {/* 35. 데스크탑용 메가 메뉴 (MUI Popover) */}
            <Popover
                open={Boolean(menuPopoverAnchor)} // 열림 상태
                anchorEl={appBarRef.current} // 기준점 (AppBar)
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }} // 기준점의 위치
                transformOrigin={{ vertical: 'top', horizontal: 'left' }} // Popover가 나타날 위치
                TransitionComponent={Grow} // 나타날 때 애니메이션
                disableRestoreFocus
                // 36. 포인터 이벤트 트릭 (UX 향상)
                // Popover 자체는 마우스 이벤트를 무시(none)하고,
                // 내부의 PaperProps(실제 내용)만 이벤트를 받도록(auto) 설정합니다.
                // -> 마우스가 메뉴와 Popover 사이를 이동해도 Popover가 닫히지 않습니다.
                sx={{ pointerEvents: 'none' }}
                PaperProps={{
                    onMouseEnter: handlePopoverOpen, // 마우스가 Popover 안으로 들어와도 열림 상태 유지
                    onMouseLeave: handlePopoverClose, // 마우스가 Popover를 떠나면 닫기 타이머 시작
                    sx: {
                        pointerEvents: 'auto',
                        width: '100vw', left: 0, borderRadius: 0, // 화면 전체 너비
                        boxShadow: '0 8px 16px -4px rgba(31, 38, 135, 0.15)',
                        background: 'rgba(255, 255, 255, 0.8)', // 반투명 배경
                        backdropFilter: 'blur(15px)', // 블러 효과
                        borderTop: '1px solid rgba(200, 200, 200, 0.3)',
                    }
                }}
            >
                {/* 메가 메뉴 내부 컨텐츠 */}
                <Box sx={{ maxWidth: '1100px', margin: '0 auto', p: 4 }}>
                    <Grid container spacing={3}>
                        {Object.entries(menuData).map(([category, items]) => {
                            // 37. 순차적 애니메이션을 위한 딜레이 계산
                            const totalAnimationDuration = 160;
                            const delayIncrement = items.length > 1 ? totalAnimationDuration / (items.length - 1) : 0;
                            
                            return (
                                <Grid item xs={12} sm={3} key={category}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                                        {categoryIcons[category]}
                                        <Typography variant="h6" sx={{ fontSize: '1.1rem', fontWeight: 'bold' }}> {category} </Typography>
                                    </Box>
                                    {/* 카테고리 밑줄 (drawLine 애니메이션 적용) */}
                                    <Divider sx={{ mb: 1.5, background: `linear-gradient(to right, ${theme.palette.secondary.main}, transparent)`, height: '2px', border: 'none', animation: Boolean(menuPopoverAnchor) ? `${drawLine} 0.5s ease-out forwards` : 'none' }} />
                                    <List sx={{ p: 0 }}>
                                        {items.map((item, index) => {
                                            const transitionDelay = Math.round(index * delayIncrement);
                                            // 9-2에서 만든 MegaMenuItem 컴포넌트 사용
                                            return <MegaMenuItem key={item.text} item={item} delay={transitionDelay} onClick={() => setMenuPopoverAnchor(null)} />;
                                        })}
                                    </List>
                                </Grid>
                            );
                        })}
                    </Grid>
                </Box>
            </Popover>
        </>
    );
};

// 38. 최종 내보내기 컴포넌트
// NavbarComponent를 ThemeProvider로 감싸서 커스텀 테마(hotelTheme)를 적용합니다.
const Navbar = () => (
    <ThemeProvider theme={hotelTheme}>
        <NavbarComponent />
    </ThemeProvider>
);

export default Navbar;