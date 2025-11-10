// 1. 필요한 라이브러리와 컴포넌트들을 가져옵니다 (import).
import React from 'react'; // 리액트 라이브러리
import { 
    Box, Container, Grid, Typography, Link, 
    IconButton, Divider, Stack 
} from '@mui/material'; // Material-UI (MUI)의 UI 컴포넌트들
import { Link as RouterLink } from 'react-router-dom'; // react-router-dom의 Link 컴포넌트
import { keyframes } from '@mui/system'; // MUI 시스템에서 keyframes를 가져와 CSS 애니메이션을 정의합니다.

// 2. MUI 아이콘들을 가져옵니다.
import HotelIcon from '@mui/icons-material/Hotel';
import PlaceIcon from '@mui/icons-material/Place';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import InstagramIcon from '@mui/icons-material/Instagram';
import FacebookIcon from '@mui/icons-material/Facebook';
import YouTubeIcon from '@mui/icons-material/YouTube';

// 3. CSS keyframes를 사용해 배경 그라데이션 애니메이션을 정의합니다.
const gradientAnimation = keyframes`
  0% { background-position: 0% 50%; } /* 애니메이션 시작 (0%) */
  50% { background-position: 100% 50%; } /* 중간 (50%) */
  100% { background-position: 0% 50%; } /* 끝 (100%) - 시작 위치로 돌아와 부드럽게 반복됨 */
`;

// 4. 커스텀 SVG 아이콘을 리액트 컴포넌트로 정의합니다. (Visa)
// 이렇게 직접 SVG 코드를 넣어 커스텀 아이콘을 만들 수 있습니다.
const VisaIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="38" height="24" viewBox="0 0 38 24" fill="none">
        <path d="M35.132 23.061H29.138L32.253 1.05h5.994l-3.115 22.011zM23.018 23.061H17.75L20.25 5.253C20.48 3.52 21.464 2.76 22.843 2.76c.944 0 1.638.36 2.145.96l.663 1.17-3.643 18.171zM15.343 7.023l-2.4-5.973H8.342c-.916 0-1.554.48-1.723.96L.01 23.06h6.241l1.084-5.163h4.759l.723 5.163h5.783L15.343 7.023zm-5.422 5.193H6.452l1.638-7.533 1.807 7.533zM37.99 5.253L38 4.653c-1.29-.93-3.095-1.56-5.18-1.56-5.18 0-8.825 3.15-8.825 7.86 0 3.33 2.05 5.82 5.42 7.02 1.5.54 2.01 .87 2.01 1.38 0 .69-.87 1.02-1.92 1.02-1.68 0-2.88-.42-3.87-1.02l-.69-.42-.72 4.05c1.23.84 3.24 1.32 5.19 1.32 5.52 0 8.97-3.09 8.97-8.07 0-4.08-2.94-6.39-5.22-7.23-.9-.33-1.44-.6-1.44-1.05 0-.42.54-.81 1.62-.81 1.26 0 2.25.33 3.09.78l.42.24.75-3.81z" fill="white" />
    </svg>
);

// 5. 커스텀 SVG 아이콘을 리액트 컴포넌트로 정의합니다. (MasterCard)
const MasterCardIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="38" height="24" viewBox="0 0 38 24" fill="none">
        <circle cx="12" cy="12" r="12" fill="#EB001B" />
        <circle cx="26" cy="12" r="12" fill="#F79E1B" opacity="0.8" />
    </svg>
);

// 6. 수상 내역을 표시하는 커스텀 컴포넌트를 정의합니다.
// 'text'라는 prop(속성)을 받아서 별 아이콘과 함께 텍스트를 표시합니다.
const AwardIcon = ({ text }) => (
    <Stack 
        direction="row" 
        alignItems="center" 
        spacing={1} 
        sx={{ 
            color: 'rgba(255, 255, 255, 0.5)', // 기본 텍스트 색상 (반투명)
            transition: 'all 0.3s ease', // 부드러운 전환 효과
            // '&:hover': CSS의 :hover와 동일. 마우스를 올렸을 때 스타일
            '&:hover': { 
                color: '#FFD700', // 금색으로 변경
                transform: 'scale(1.05)', // 살짝 확대
                textShadow: '0 0 8px rgba(255, 215, 0, 0.7)' // 금색 그림자 효과
            } 
        }}
    >
        {/* 별 모양 SVG 아이콘 */}
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" />
        </svg>
        {/* 'text' prop으로 받은 텍스트를 표시 */}
        <Typography variant="caption" sx={{ fontWeight: 'bold' }}>{text}</Typography>
    </Stack>
);


// 7. 메인 Footer 컴포넌트를 정의합니다.
const Footer = () => {
    // 8. 푸터에 표시될 호텔 정보를 객체로 관리합니다.
    // 이렇게 데이터를 분리하면 나중에 수정하기 편리합니다.
    const hotelInfo = {
        name: '제미니 호텔',
        address: '서울특별시 강남구 테헤란로 123',
        phone: '02-1234-5678',
        email: 'contact@geminihotel.com',
        ceo: '홍길동',
        businessNumber: '123-45-67890',
        tourismBusinessNumber: '제2025-01호',
        mailOrderBusinessNumber: '제2025-서울강남-01234호',
    };

    // 9. 푸터 링크에 공통으로 적용할 스타일을 객체로 정의합니다. (재사용)
    const footerLinkStyle = {
        color: 'rgba(255, 255, 255, 0.7)', // 기본 링크 색상 (반투명)
        textDecoration: 'none', // 밑줄 제거
        transition: 'color 0.2s ease-in-out', // 색상 변경 시 부드러운 효과
        '&:hover': {
            color: '#fff', // 마우스 올리면 흰색
            textDecoration: 'underline' // 마우스 올리면 밑줄 표시
        }
    };

    // 10. 소셜 미디어 아이콘에 공통으로 적용할 스타일을 정의합니다. (재사용)
    const socialIconStyle = {
        color: 'rgba(255, 255, 255, 0.7)',
        transition: 'transform 0.2s ease-in-out, color 0.2s ease-in-out',
        '&:hover': {
            color: '#fff',
            transform: 'scale(1.2)' // 마우스 올리면 1.2배 확대
        }
    };

    // 11. JSX (HTML과 유사한) 코드를 반환하여 화면에 그릴 내용을 정의합니다.
    return (
        // 12. <footer> 태그 역할을 하는 Box 컴포넌트입니다.
        <Box 
            component="footer" // HTML 태그를 'footer'로 렌더링 (시맨틱 웹)
            sx={{
                // 13. 'sx' prop은 MUI 컴포넌트에 직접 CSS 스타일을 적용하는 강력한 기능입니다.
                background: 'linear-gradient(135deg, #1A2833, #2C3E50, #1A2833)', // 배경 그라데이션
                backgroundSize: '200% 200%', // 애니메이션을 위해 배경 크기를 2배로
                animation: `${gradientAnimation} 15s ease infinite`, // 3번에서 정의한 애니메이션 적용
                color: 'white', // 기본 글자색
                pt: 3, // padding-top (위쪽 여백)
                pb: 2, // padding-bottom (아래쪽 여백)
            }}
        >
            {/* 14. Container: 내용을 중앙에 정렬하고 최대 너비를 제한합니다. (maxWidth="lg") */}
            <Container maxWidth="lg">
                {/* 15. Grid: 반응형 레이아웃을 만듭니다. 'container'로 감싸고 'item'으로 항목을 배치합니다. */}
                <Grid container spacing={4}>
                    
                    {/* 16. 그리드 첫 번째 항목 (호텔 기본 정보) */}
                    {/* 'xs={12}' : 모바일(extra-small)에서는 12칸 (가로 전체)
                        'sm={6}'  : 태블릿(small)에서는 6칸 (절반)
                        'md={4}'  : 데스크탑(medium)에서는 4칸 (1/3)
                        이것이 MUI 그리드 시스템의 핵심인 '반응형' 레이아웃입니다.
                    */}
                    <Grid item xs={12} sm={6} md={4}>
                        {/* Stack: 자식 요소들을 가로(row) 또는 세로(column)로 정렬할 때 유용합니다. */}
                        <Stack direction="row" alignItems="center" spacing={1.5} mb={2}>
                            <HotelIcon sx={{ fontSize: '1.75rem', transition: 'transform 0.3s ease', '&:hover': { transform: 'rotate(-10deg)' } }} />
                            <Typography variant="h6" component="div" sx={{ fontWeight: 'bold' }}>
                                {hotelInfo.name}
                            </Typography>
                        </Stack>
                        <Stack spacing={1.5}>
                            <Stack direction="row" alignItems="center" spacing={1.5}>
                                <PlaceIcon fontSize="small" />
                                <Typography variant="body2">{hotelInfo.address}</Typography>
                            </Stack>
                            <Stack direction="row" alignItems="center" spacing={1.5}>
                                <PhoneIcon fontSize="small" />
                                {/* 'tel:'을 사용해 전화 걸기 링크를 만듭니다. */}
                                <Link href={`tel:${hotelInfo.phone}`} sx={footerLinkStyle}>
                                    {hotelInfo.phone}
                                </Link>
                            </Stack>
                            <Stack direction="row" alignItems="center" spacing={1.5}>
                                <EmailIcon fontSize="small" />
                                {/* 'mailto:'를 사용해 이메일 링크를 만듭니다. */}
                                <Link href={`mailto:${hotelInfo.email}`} sx={footerLinkStyle}>
                                    {hotelInfo.email}
                                </Link>
                            </Stack>
                        </Stack>
                    </Grid>

                    {/* 17. 그리드 두 번째 항목 (호텔 정보 링크) */}
                    <Grid item xs={6} sm={3} md={2}>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>호텔 정보</Typography>
                        <Stack spacing={1}>
                            {/* 18. react-router-dom 연동 (매우 중요!)
                                - MUI Link에 'component={RouterLink}'를 전달합니다.
                                - 이러면 MUI Link가 react-router-dom의 Link처럼 동작합니다.
                                - 'to="/rooms"'는 /rooms 경로로 페이지 이동을 의미합니다. (새로고침 없이)
                            */}
                            <Link component={RouterLink} to="/rooms" sx={footerLinkStyle}>객실</Link>
                            <Link component={RouterLink} to="/dining" sx={footerLinkStyle}>다이닝</Link>
                            <Link component={RouterLink} to="/facilities" sx={footerLinkStyle}>부대시설</Link>
                        </Stack>
                    </Grid>

                    {/* 19. 그리드 세 번째 항목 (고객 지원 링크) */}
                    <Grid item xs={6} sm={3} md={2}>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>고객 지원</Typography>
                        <Stack spacing={1}>
                            <Link component={RouterLink} to="/directions" sx={footerLinkStyle}>오시는 길</Link>
                            <Link component={RouterLink} to="/faq" sx={footerLinkStyle}>자주 묻는 질문</Link>
                            <Link component={RouterLink} to="/privacy" sx={footerLinkStyle}>개인정보처리방침</Link>
                            <Link component={RouterLink} to="/terms" sx={footerLinkStyle}>이용약관</Link>
                        </Stack>
                    </Grid>

                    {/* 20. 그리드 네 번째 항목 (소셜 미디어) */}
                    <Grid item xs={12} sm={12} md={4}>
                        <Typography variant="h6" gutterBottom sx={{ fontWeight: 'bold' }}>소셜 미디어</Typography>
                        <Stack direction="row" spacing={1} mb={3}>
                            {/* 21. IconButton: 아이콘 전용 버튼입니다.
                                - 'component="a"' : 이 버튼을 <a> 태그(링크)로 렌더링합니다.
                                - 'href="..."' : 이동할 URL
                                - 'target="_blank"' : 새 탭에서 열기
                            */}
                            <IconButton component="a" href="https://www.instagram.com/" target="_blank" sx={socialIconStyle}>
                                <InstagramIcon />
                            </IconButton>
                            <IconButton component="a" href="https://www.facebook.com/" target="_blank" sx={socialIconStyle}>
                                <FacebookIcon />
                            </IconButton>
                            <IconButton component="a" href="https://www.youtube.com/" target="_blank" sx={socialIconStyle}>
                                <YouTubeIcon />
                            </IconButton>
                        </Stack>
                    </Grid>
                </Grid>

                {/* 22. Divider: 구분선입니다. */}
                <Divider sx={{ my: 2, borderColor: 'rgba(255, 255, 255, 0.2)' }} />

                {/* 23. 사업자 정보 섹션 */}
                <Stack
                    // 24. 반응형 'direction' (방향)
                    // 모바일(xs)에서는 'column'(세로) 정렬, 태블릿(sm)부터는 'row'(가로) 정렬
                    direction={{ xs: 'column', sm: 'row' }}
                    justifyContent="space-between" // 가로 정렬 시 양쪽 끝으로 요소를 배치
                    alignItems="center" // 세로 중앙 정렬
                    spacing={{ xs: 3, sm: 2 }} // 반응형 'spacing' (간격)
                >
                    <Box sx={{
                        color: 'rgba(255, 255, 255, 0.5)',
                        fontSize: '0.75rem',
                        // 25. 반응형 'textAlign' (텍스트 정렬)
                        // 모바일(xs)에서는 'center', 태블릿(sm)부터는 'left'
                        textAlign: { xs: 'center', sm: 'left' }
                    }}>
                        <Typography variant="inherit">{hotelInfo.name} | 대표: {hotelInfo.ceo} | 사업자등록번호: {hotelInfo.businessNumber}</Typography>
                        <Typography variant="inherit">관광사업자등록번호: {hotelInfo.tourismBusinessNumber} | 통신판매업신고번호: {hotelInfo.mailOrderBusinessNumber}</Typography>
                    </Box>
                </Stack>

                {/* 26. 두 번째 구분선 */}
                <Divider sx={{ my: 2, borderColor: 'rgba(255, 255, 255, 0.2)' }} />

                {/* 27. 수상 내역, 결제 아이콘, 저작권 섹션 */}
                <Box sx={{ 
                    display: 'flex', 
                    justifyContent: 'center', // 가로 중앙
                    alignItems: 'center', // 세로 중앙
                    flexDirection: 'column', // 세로로 쌓기
                    gap: 2 // 자식 요소들 사이의 간격
                }}>
                    {/* 수상 내역 (6번에서 만든 AwardIcon 컴포넌트 사용) */}
                    <Stack direction="row" spacing={3} alignItems="center">
                        <AwardIcon text="Forbes 5-Star" />
                        <AwardIcon text="TripAdvisor's Choice" />
                    </Stack>
                    {/* 결제 아이콘 (4, 5번에서 만든 커스텀 아이콘 사용) */}
                    <Stack direction="row" justifyContent="center" alignItems="center" spacing={2}>
                        <VisaIcon />
                        <MasterCardIcon />
                    </Stack>
                    {/* 28. 저작권 표시 (동적 연도)
                        - '{new Date().getFullYear()}'는 JavaScript 코드입니다.
                        - 현재 연도를 자동으로 가져와서 표시해줍니다. (예: 2025)
                        - 매년 코드를 수정할 필요가 없습니다.
                    */}
                    <Typography variant="body2" sx={{ color: 'rgba(255, 255, 255, 0.5)' }}>
                        © {new Date().getFullYear()} {hotelInfo.name}. All Rights Reserved.
                    </Typography>
                </Box>
            </Container>
        </Box>
    );
};

// 29. Footer 컴포넌트를 다른 파일에서 사용할 수 있도록 내보냅니다 (export).
export default Footer;