import React from 'react';
import { useInView } from 'react-intersection-observer';
import { 
    Container, Typography, Box, Paper, List, ListItem, ListItemText, Stack, Divider, 
    Link, ListItemIcon, Alert, AlertTitle, Fab, ListItemButton,
    Accordion, AccordionSummary, AccordionDetails // ✅ 1. Accordion 관련 컴포넌트 import
} from '@mui/material';

// 아이콘 임포트
import ArticleIcon from '@mui/icons-material/Article';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import GavelIcon from '@mui/icons-material/Gavel';
import PaymentIcon from '@mui/icons-material/Payment';
import NoMeetingRoomIcon from '@mui/icons-material/NoMeetingRoom';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import UpdateIcon from '@mui/icons-material/Update';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp'; // ✅ 2. 맨 위로 가기 아이콘 import
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'; // ✅ 3. Accordion 펼치기 아이콘 import

// Section 컴포넌트는 그대로 사용합니다.
const Section = ({ id, icon, title, children, defaultExpanded = false }) => { // ✅ defaultExpanded prop 추가
    const { ref, inView } = useInView({
        triggerOnce: true,
        threshold: 0.1,
    });

    return (
        <Paper 
            ref={ref}
            id={id}
            elevation={2} 
            sx={{
                p: { xs: 2, sm: 3 },
                my: 2, // 간격 살짝 조정
                borderRadius: '16px',
                scrollMarginTop: '80px',
                opacity: inView ? 1 : 0,
                transform: inView ? 'translateY(0)' : 'translateY(20px)',
                transition: 'opacity 0.7s ease-out, transform 0.7s ease-out',
                overflow: 'hidden', // Accordion의 border-radius를 위해 추가
            }}
        >
            {/* ✅ 4. 내용을 Accordion으로 감쌉니다. */}
            <Accordion elevation={0} defaultExpanded={defaultExpanded} sx={{ '&.Mui-expanded:before': { opacity: 1 } }}>
                <AccordionSummary
                    expandIcon={<ExpandMoreIcon />}
                    aria-controls={`${id}-content`}
                    id={`${id}-header`}
                    sx={{ p: 0 }}
                >
                    <Stack direction="row" spacing={1.5} alignItems="center">
                        {icon}
                        <Typography variant="h6" component="h2" sx={{ fontWeight: 'bold' }}>{title}</Typography>
                    </Stack>
                </AccordionSummary>
                <AccordionDetails sx={{ p: 0, pt: 2 }}>
                    <Divider sx={{ mb: 2 }}/>
                    {children}
                </AccordionDetails>
            </Accordion>
        </Paper>
    );
};

const TermsAndConditionsPage = () => {
    // 빠른 탐색 메뉴 데이터
    const navItems = [
        { id: 'section1', title: '제1조 (목적)', icon: <GavelIcon fontSize="small" /> },
        { id: 'section2', title: '제2조 (용어의 정의)', icon: <CheckCircleOutlineIcon fontSize="small" /> },
        { id: 'section3', title: '제3조 (예약 및 결제)', icon: <PaymentIcon fontSize="small" /> },
        { id: 'section4', title: '제4조 (취소 및 환불)', icon: <NoMeetingRoomIcon fontSize="small" /> },
        { id: 'section5', title: '제5조 (의무)', icon: <HowToRegIcon fontSize="small" /> },
    ];

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <Box sx={{ position: 'relative' }}>
            {/* ✅ 5. 빠른 탐색 메뉴 추가 */}
            <Box component="nav" sx={{ display: { xs: 'none', lg: 'block' }, top: '100px', width: '240px', flexShrink: 0, position: 'absolute', left: 'calc(100% + 32px)'}}>
                <Paper elevation={1} sx={{ p: 1.5, borderRadius: '12px' }}>
                    <Typography variant="overline" sx={{ pl: 2, color: 'text.secondary' }}>On this page</Typography>
                    <List dense>
                        {navItems.map((item) => (
                            <ListItem key={item.id} disablePadding>
                                <ListItemButton component={Link} href={`#${item.id}`} sx={{ py: 0.5, borderRadius: '8px' }}>
                                    <ListItemIcon sx={{ minWidth: 32 }}>{item.icon}</ListItemIcon>
                                    <ListItemText primary={item.title} primaryTypographyProps={{ variant: 'body2' }} />
                                </ListItemButton>
                            </ListItem>
                        ))}
                    </List>
                </Paper>
            </Box>

            <Container maxWidth="md" sx={{ py: 5 }}>
                <Box textAlign="center" mb={5}>
                    <ArticleIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                    <Typography variant="h4" component="h1" fontWeight="bold">이용약관</Typography>
                    <Typography color="text.secondary">제미니 호텔의 서비스를 이용해주셔서 감사합니다.</Typography>
                </Box>

                <Alert severity="warning" icon={<UpdateIcon fontSize="inherit" />} sx={{ mb: 4, borderRadius: '12px' }}>
                    <AlertTitle>약관 시행일: 2025년 10월 17일</AlertTitle>
                    본 약관의 내용은 당사 사정에 따라 변경될 수 있습니다.
                </Alert>

                {/* ✅ 첫 번째 섹션은 기본으로 펼쳐지도록 defaultExpanded prop 추가 */}
                <Section id="section1" icon={<GavelIcon color="primary" />} title="제1조 (목적)" defaultExpanded={true}>
                    <Typography paragraph>이 약관은 제미니 호텔(이하 '호텔')이 운영하는 웹사이트에서 제공하는 예약 및 관련 서비스(이하 '서비스')를 이용함에 있어 호텔과 이용자의 권리, 의무 및 책임사항을 규정함을 목적으로 합니다.</Typography>
                </Section>
                
                <Section id="section2" icon={<CheckCircleOutlineIcon color="primary" />} title="제2조 (용어의 정의)">
                    <List dense>
                        <ListItem><ListItemText primary="• 이용자: 호텔 웹사이트에 접속하여 이 약관에 따라 호텔이 제공하는 서비스를 받는 회원 및 비회원" /></ListItem>
                        <ListItem><ListItemText primary="• 회원: 호텔에 개인정보를 제공하여 회원등록을 한 자로서, 호텔의 정보를 지속적으로 제공받으며, 호텔이 제공하는 서비스를 계속적으로 이용할 수 있는 자" /></ListItem>
                        <ListItem><ListItemText primary="• 비회원: 회원에 가입하지 않고 호텔이 제공하는 서비스를 이용하는 자" /></ListItem>
                    </List>
                </Section>

                <Section id="section3" icon={<PaymentIcon color="primary" />} title="제3조 (예약 및 결제)">
                    <Typography paragraph>① 이용자는 호텔이 정한 양식에 따라 객실 예약을 신청하며, 예약금 전액을 결제함으로써 예약이 성립됩니다.</Typography>
                    <Typography paragraph>② 결제는 신용카드, 계좌이체 등 호텔이 인정하는 결제 수단을 통해 이루어집니다. 미성년자의 경우 법정대리인의 동의를 얻어야 합니다.</Typography>
                </Section>

                <Section id="section4" icon={<NoMeetingRoomIcon color="primary" />} title="제4조 (예약 취소 및 환불 규정)">
                    <Typography paragraph>호텔의 예약 취소 및 환불 규정은 다음과 같으며, 성수기 및 특별 프로모션 기간에는 별도의 규정이 적용될 수 있습니다.</Typography>
                    <List dense>
                        <ListItem><ListItemText primary="• 체크인 7일 전까지: 전액 환불" /></ListItem>
                        <ListItem><ListItemText primary="• 체크인 3일 전까지: 50% 환불" /></ListItem>
                        <ListItem><ListItemText primary="• 체크인 1일 전 및 당일 취소: 환불 불가" /></ListItem>
                        <ListItem><ListItemText primary="• 노쇼(No-Show): 환불 불가" /></ListItem>
                    </List>
                </Section>
                
                <Section id="section5" icon={<HowToRegIcon color="primary" />} title="제5조 (호텔과 이용자의 의무)">
                    <Typography paragraph><strong>호텔의 의무:</strong> 호텔은 법령과 이 약관이 정하는 바에 따라 지속적이고 안정적으로 서비스를 제공하는 데 최선을 다하여야 합니다.</Typography>
                    <Typography paragraph><strong>이용자의 의무:</strong> 이용자는 관계 법령, 이 약관의 규정, 이용 안내 등 호텔이 통지하는 사항을 준수하여야 하며, 호텔의 업무에 방해되는 행위를 하여서는 안 됩니다.</Typography>
                </Section>
            </Container>

            {/* ✅ 6. 맨 위로 가기 버튼 추가 */}
            <Fab color="primary" size="small" onClick={scrollToTop} sx={{ position: 'fixed', bottom: 32, right: 32, opacity: 0.9 }}>
                <KeyboardArrowUpIcon />
            </Fab>
        </Box>
    );
};

export default TermsAndConditionsPage;