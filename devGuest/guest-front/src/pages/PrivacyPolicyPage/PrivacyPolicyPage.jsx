import React from 'react';
import { useInView } from 'react-intersection-observer';
import { 
    Container, Typography, Box, Paper, List, ListItem, ListItemText, Stack, Divider, 
    Link, Fab, ListItemButton, Alert, AlertTitle, ListItemIcon,
    Accordion, AccordionSummary, AccordionDetails // ✅ 1. Accordion 관련 컴포넌트 import
} from '@mui/material';

// 아이콘 임포트
import GavelIcon from '@mui/icons-material/Gavel';
import UpdateIcon from '@mui/icons-material/Update';
import ShareIcon from '@mui/icons-material/Share';
import RuleIcon from '@mui/icons-material/Rule';
import ListAltIcon from '@mui/icons-material/ListAlt';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import InfoIcon from '@mui/icons-material/Info';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore'; // ✅ 2. Accordion 펼치기 아이콘 import

// ✅ 3. Section 컴포넌트를 Accordion을 사용하도록 수정합니다.
const Section = ({ id, icon, title, children, defaultExpanded = false }) => {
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
                my: 2,
                borderRadius: '16px',
                scrollMarginTop: '80px',
                opacity: inView ? 1 : 0,
                transform: inView ? 'translateY(0)' : 'translateY(20px)',
                transition: 'opacity 0.7s ease-out, transform 0.7s ease-out',
                overflow: 'hidden',
            }}
        >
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


const PrivacyPolicyPage = () => {
    // 빠른 탐색 메뉴 아이템 데이터
    const navItems = [
        { id: 'section1', title: '제1조 (처리 목적)', icon: <GavelIcon fontSize="small" /> },
        { id: 'section2', title: '제2조 (보유 기간)', icon: <UpdateIcon fontSize="small" /> },
        { id: 'section3', title: '제3조 (제3자 제공)', icon: <ShareIcon fontSize="small" /> },
        { id: 'section4', title: '제4조 (권리·의무)', icon: <RuleIcon fontSize="small" /> },
        { id: 'section5', title: '제5조 (처리 항목)', icon: <ListAltIcon fontSize="small" /> },
        { id: 'section6', title: '제6조 (파기)', icon: <DeleteForeverIcon fontSize="small" /> },
        { id: 'section7', title: '제7조 (보호책임자)', icon: <AdminPanelSettingsIcon fontSize="small" /> },
    ];

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <Box sx={{ position: 'relative' }}>
            {/* 빠른 탐색 메뉴 (화면이 클 때만 보임) */}
            <Box
                component="nav"
                sx={{
                    display: { xs: 'none', lg: 'block' },
                    width: '240px',
                    flexShrink: 0,
                    position: 'absolute',
                    left: 'calc(100% + 32px)',
                }}
            >
                <Paper elevation={1} sx={{ p: 1.5, borderRadius: '12px' }}>
                    <Typography variant="overline" sx={{ pl: 2, color: 'text.secondary' }}>
                        On this page
                    </Typography>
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
                    <InfoIcon sx={{ fontSize: 40, color: 'primary.main', mb: 1 }} />
                    <Typography variant="h4" component="h1" fontWeight="bold">
                        개인정보처리방침
                    </Typography>
                    <Typography color="text.secondary">
                        제미니 호텔은 고객님의 개인정보를 소중하게 생각합니다.
                    </Typography>
                </Box>

                <Alert severity="info" icon={<UpdateIcon fontSize="inherit" />} sx={{ mb: 4, borderRadius: '12px' }}>
                    <AlertTitle>최종 수정일: 2025년 10월 17일</AlertTitle>
                    이 개인정보처리방침은 해당 날짜부터 적용됩니다.
                </Alert>

                {/* --- 각 조항 내용 --- */}
                {/* ✅ 4. 첫 번째 섹션이 기본으로 펼쳐지도록 defaultExpanded={true}를 추가합니다. */}
                <Section id="section1" icon={<GavelIcon color="primary" />} title="제1조 (개인정보의 처리 목적)" defaultExpanded={true}>
                    <Typography paragraph>호텔은 다음의 목적을 위하여 개인정보를 처리합니다...</Typography>
                    <List dense>
                        <ListItem><ListItemIcon sx={{ minWidth: 32 }}><CheckCircleOutlineIcon fontSize="small" color="action" /></ListItemIcon><ListItemText primary="홈페이지 회원가입 및 관리" secondary="회원 가입의사 확인, 본인 식별·인증 등" /></ListItem>
                        <ListItem><ListItemIcon sx={{ minWidth: 32 }}><CheckCircleOutlineIcon fontSize="small" color="action" /></ListItemIcon><ListItemText primary="재화 또는 서비스 제공" secondary="객실 예약, 서비스 제공, 요금결제·정산 등" /></ListItem>
                        <ListItem><ListItemIcon sx={{ minWidth: 32 }}><CheckCircleOutlineIcon fontSize="small" color="action" /></ListItemIcon><ListItemText primary="마케팅 및 광고에의 활용" secondary="신규 서비스 개발, 이벤트 정보 제공 등" /></ListItem>
                    </List>
                </Section>
                
                <Section id="section2" icon={<UpdateIcon color="primary" />} title="제2조 (개인정보의 처리 및 보유 기간)">
                    <Typography paragraph>① 호텔은 법령에 따른 개인정보 보유·이용기간 또는 정보주체로부터 동의받은 기간 내에서 개인정보를 처리·보유합니다.</Typography>
                    <Typography>② 각각의 개인정보 처리 및 보유 기간은 다음과 같습니다.</Typography>
                    <List dense>
                        <ListItem><ListItemText primary="• 홈페이지 회원 가입 및 관리 : 홈페이지 탈퇴 시까지" /></ListItem>
                        <ListItem><ListItemText primary="• 전자상거래에서의 계약·청약철회, 대금결제 등 기록 : 5년" /></ListItem>
                    </List>
                </Section>
                
                <Section id="section3" icon={<ShareIcon color="primary" />} title="제3조 (개인정보의 제3자 제공)">
                    <Typography paragraph>호텔은 정보주체의 개인정보를 제1조(개인정보의 처리 목적)에서 명시한 범위 내에서만 처리하며, 정보주체의 동의, 법률의 특별한 규정 등 「개인정보 보호법」에 해당하는 경우에만 개인정보를 제3자에게 제공합니다.</Typography>
                </Section>

                <Section id="section4" icon={<RuleIcon color="primary" />} title="제4조 (정보주체와 법정대리인의 권리·의무 및 그 행사방법)">
                    <Typography paragraph>정보주체는 호텔에 대해 언제든지 개인정보 열람·정정·삭제·처리정지 요구 등의 권리를 행사할 수 있습니다.</Typography>
                </Section>

                <Section id="section5" icon={<ListAltIcon color="primary" />} title="제5조 (처리하는 개인정보의 항목)">
                    <Typography paragraph>호텔은 다음의 개인정보 항목을 처리하고 있습니다.</Typography>
                    <List dense>
                        <ListItem><ListItemText primary="• 필수항목 : 성명, 생년월일, 아이디, 비밀번호, 주소, 전화번호, 이메일주소" /></ListItem>
                        <ListItem><ListItemText primary="• 선택항목 : 결혼여부, 관심분야" /></ListItem>
                    </List>
                </Section>
                
                <Section id="section6" icon={<DeleteForeverIcon color="primary" />} title="제6조 (개인정보의 파기)">
                    <Typography paragraph>호텔은 개인정보 보유기간의 경과, 처리목적 달성 등 개인정보가 불필요하게 되었을 때에는 지체없이 해당 개인정보를 파기합니다.</Typography>
                </Section>
                
                <Section id="section7" icon={<AdminPanelSettingsIcon color="primary" />} title="제7조 (개인정보 보호책임자)">
                    <Typography paragraph>호텔은 개인정보 처리와 관련한 정보주체의 불만처리 및 피해구제 등을 위하여 아래와 같이 개인정보 보호책임자를 지정하고 있습니다.</Typography>
                    <Box sx={{ p: 2, backgroundColor: (theme) => theme.palette.mode === 'dark' ? 'grey.800' : 'grey.100', borderRadius: '8px' }}>
                        <Typography variant="subtitle2">▶ 개인정보 보호책임자</Typography>
                        <Typography><strong>성명 :</strong> 홍길동</Typography>
                        <Typography><strong>직책 :</strong> 개인정보 보호책임자 (CPO)</Typography>
                        <Typography><strong>연락처 :</strong> 02-1234-5678, contact@geminihotel.com</Typography>
                    </Box>
                </Section>
            </Container>

            {/* 맨 위로 가기 버튼 */}
            <Fab color="primary" size="small" onClick={scrollToTop} sx={{ position: 'fixed', bottom: 32, right: 32, opacity: 0.9 }}>
                <KeyboardArrowUpIcon />
            </Fab>
        </Box>
    );
};

export default PrivacyPolicyPage;