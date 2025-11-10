import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
    Box, Typography, Paper, Alert, CircularProgress, Table, TableBody,
    TableCell, TableContainer, TableHead, TableRow, TablePagination,
    Chip, Button, Grid, Card, CardContent, TextField, Select,
    MenuItem, FormControl, InputLabel, Checkbox, IconButton, Tooltip,
    Dialog, DialogTitle, DialogContent, DialogContentText, DialogActions, Toolbar,
    Collapse, Skeleton, Badge, List, ListItem, ListItemText
} from '@mui/material';
import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import reviewService from '../../services/reviewService';
import { useSnackbar } from '../../contexts/SnackbarContext';
import { format, isToday } from 'date-fns';

// --- 아이콘 임포트 ---
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import ReportProblemIcon from '@mui/icons-material/ReportProblem';
import TodayIcon from '@mui/icons-material/Today';
import ReportOffIcon from '@mui/icons-material/ReportOff';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import BlockIcon from '@mui/icons-material/Block';
import GroupIcon from '@mui/icons-material/Group';


// 로딩 시 보여줄 스켈레톤 컴포넌트
const TableSkeleton = () => (
    [...Array(5)].map((_, index) => (
        <TableRow key={index}>
            <TableCell colSpan={10}>
                <Skeleton animation="wave" variant="text" sx={{ width: '100%', height: 40 }} />
            </TableCell>
        </TableRow>
    ))
);

const API_BASE = (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_BASE) ? import.meta.env.VITE_API_BASE : 'http://localhost:8080';

const AdminReports = () => {
    // --- 상태(State) 관리 ---
    const [reports, setReports] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { setSnackbar } = useSnackbar();
    const token = localStorage.getItem('token');

    // --- URL 쿼리 파라미터를 이용한 필터 상태 관리 ---
    const [searchParams, setSearchParams] = useSearchParams();
    const statusFilter = searchParams.get('status') || 'ALL';
    const typeFilter = searchParams.get('type') || 'ALL';
    const searchTerm = searchParams.get('search') || '';

    // 디바운싱을 위한 상태
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState(searchTerm);

    // 페이지네이션 상태
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    // UI 제어 상태
    const [selected, setSelected] = useState([]);
    const [expandedRowId, setExpandedRowId] = useState(null);
    const [modalState, setModalState] = useState({ content: false, confirm: false, group: false });
    const [currentItem, setCurrentItem] = useState(null);
    const [dialogAction, setDialogAction] = useState(null);
    const [groupedReports, setGroupedReports] = useState([]);
    // --- 관리자 메모 편집 상태 ---
    const [noteEdits, setNoteEdits] = useState({}); // { reportId: text }
    const [savingStatus, setSavingStatus] = useState({}); // { reportId: 'idle'|'saving'|'saved'|'error' }
    const NOTE_MAX = 1000;

    // --- 데이터 로딩 및 필터링 ---
    const fetchReports = useCallback(async () => {
        setLoading(true);
        try {
            const filters = { status: statusFilter, type: typeFilter, searchTerm };
            const res = await reviewService.getReports(token, filters);
            const list = Array.isArray(res.data) ? res.data : [];
            setReports(list);
            // 초기 noteEdits 초기화
            const initialNotes = {};
            list.forEach(r => { initialNotes[r.id] = r.adminNote || ''; });
            setNoteEdits(initialNotes);
        } catch (err) {
            setError('신고 내역을 불러오는 데 실패했습니다.');
        } finally {
            setLoading(false);
        }
    }, [token, statusFilter, typeFilter, searchTerm]);

    useEffect(() => {
        fetchReports();
    }, [fetchReports]);

    // 검색어 디바운싱 처리
    useEffect(() => {
        const handler = setTimeout(() => {
            const params = new URLSearchParams(searchParams.toString());
            if (debouncedSearchTerm) params.set('search', debouncedSearchTerm); else params.delete('search');
            setSearchParams(params, { replace: true });
        }, 500);
        return () => clearTimeout(handler);
    }, [debouncedSearchTerm, setSearchParams, searchParams]);

    // --- 관리자 메모 자동 저장(debounce) ---
    useEffect(() => {
        const timers = {};
        Object.keys(noteEdits).forEach(key => {
            const id = key;
            if (timers[id]) clearTimeout(timers[id]);
            // schedule save after 1.5s of inactivity
            timers[id] = setTimeout(async () => {
                const note = noteEdits[id];
                // find corresponding report
                const report = reports.find(r => String(r.id) === String(id));
                if (!report) return;
                // if unchanged, skip
                if ((report.adminNote || '') === (note || '')) return;
                setSavingStatus(prev => ({ ...prev, [id]: 'saving' }));
                try {
                    const res = await fetch(`${API_BASE}/api/admin/reports/${id}/note`, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify({ note }) });
                    const text = await res.text();
                    if (!res.ok) { console.error('autosave failed', res.status, text); setSavingStatus(prev => ({ ...prev, [id]: 'error' })); return; }
                    setReports(prev => prev.map(r => r.id === Number(id) ? { ...r, adminNote: note } : r));
                    setSavingStatus(prev => ({ ...prev, [id]: 'saved' }));
                } catch (err) {
                    console.error('autosave error', err);
                    setSavingStatus(prev => ({ ...prev, [id]: 'error' }));
                }
            }, 1500);
        });
        return () => {
            Object.values(timers).forEach(t => clearTimeout(t));
        };
    }, [noteEdits]);

    // --- 요약 정보 및 유사 신고 계산 ---
    const { summary, reportCounts } = useMemo(() => {
        const counts = {};
        reports.forEach(r => {
            const targetId = `${r.type}-${r.content?.id}`;
            counts[targetId] = (counts[targetId] || 0) + 1;
        });
        return {
            summary: {
                total: reports.length,
                pending: reports.filter(r => r.status === 'PENDING').length,
                today: reports.filter(r => isToday(new Date(r.createdAt))).length,
            },
            reportCounts: counts
        };
    }, [reports]);

    // --- 이벤트 핸들러 ---
    const handleFilterChange = (key, value) => {
        setSearchParams(prev => {
            prev.set(key, value);
            return prev;
        }, { replace: true });
    };
    
    // --- 👇 [수정] 빠진 페이지네이션 핸들러 추가 ---
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0); // 페이지당 행 수가 바뀌면 첫 페이지로 돌아갑니다.
    };
    // --- 👆 여기까지 추가 ---

    // --- 액션 핸들러 (API 연동 및 UI 즉시 업데이트) ---
    const handleConfirmAction = async () => {
        if (!currentItem) return;
        let successMessage = '';
        try {
            if (dialogAction === 'delete') {
                await reviewService.deleteReportedContent(currentItem.id, token);
                setReports(prev => prev.filter(r => r.id !== currentItem.id));
                successMessage = `ID ${currentItem.id}의 콘텐츠가 삭제되었습니다.`;
            } else if (dialogAction === 'warn') {
                successMessage = `${currentItem.content?.authorUsername}님에게 경고를 보냈습니다. (백엔드 구현 필요)`;
            } else if (dialogAction === 'suspend') {
                successMessage = `${currentItem.content?.authorUsername}님을 정지 처리했습니다. (백엔드 구현 필요)`;
            }
            setSnackbar({ open: true, message: successMessage, severity: 'success' });
        } catch (error) {
            setSnackbar({ open: true, message: '작업에 실패했습니다.', severity: 'error' });
        }
        setModalState(prev => ({ ...prev, confirm: false }));
    };

    const handleResolveReports = async (reportIds) => {
        try {
            await reviewService.updateReportStatusBulk(reportIds, 'RESOLVED', token);
            setReports(prev => prev.map(r => reportIds.includes(r.id) ? { ...r, status: 'RESOLVED' } : r));
            setSelected(prev => prev.filter(id => !reportIds.includes(id)));
            setSnackbar({ open: true, message: `${reportIds.length}개 신고가 처리 완료되었습니다.`, severity: 'success' });
        } catch (error) {
            setSnackbar({ open: true, message: '상태 변경에 실패했습니다.', severity: 'error' });
        }
    };
    
    // --- 기타 핸들러 ---
    const handleOpenGroupedModal = (item) => {
        const targetId = item.content?.id;
        const targetType = item.type;
        setGroupedReports(reports.filter(r => r.type === targetType && r.content?.id === targetId));
        setModalState(prev => ({ ...prev, group: true }));
    };

    const handleCheckboxClick = (event, id) => {
        const selectedIndex = selected.indexOf(id);
        let newSelected = [];
        if (selectedIndex === -1) { newSelected = newSelected.concat(selected, id); } 
        else if (selectedIndex === 0) { newSelected = newSelected.concat(selected.slice(1)); } 
        else if (selectedIndex === selected.length - 1) { newSelected = newSelected.concat(selected.slice(0, -1)); } 
        else if (selectedIndex > 0) { newSelected = newSelected.concat(selected.slice(0, selectedIndex), selected.slice(selectedIndex + 1)); }
        setSelected(newSelected);
    };

    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
            const newSelecteds = reports.map((n) => n.id);
            setSelected(newSelecteds);
            return;
        }
        setSelected([]);
    };

    const isSelected = (id) => selected.indexOf(id) !== -1;

    return (
        <Box sx={{ maxWidth: 1200, margin: 'auto', p: 3 }}>
            <Typography variant="h4" gutterBottom>고객 후기 신고 관리 대시보드</Typography>

            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={4}><Card sx={{ cursor: 'pointer', '&:hover': { boxShadow: 4 } }} onClick={() => handleFilterChange('status', 'ALL')}><CardContent><Typography variant="h6">총 신고 수</Typography><Typography variant="h4"><ReportProblemIcon /> {summary.total}</Typography></CardContent></Card></Grid>
                <Grid item xs={12} sm={4}><Card sx={{ cursor: 'pointer', '&:hover': { boxShadow: 4 } }} onClick={() => handleFilterChange('status', 'PENDING')}><CardContent><Typography variant="h6">처리 대기</Typography><Typography variant="h4" color="error"><PendingActionsIcon /> {summary.pending}</Typography></CardContent></Card></Grid>
                <Grid item xs={12} sm={4}><Card><CardContent><Typography variant="h6">오늘 접수</Typography><Typography variant="h4" color="primary"><TodayIcon /> {summary.today}</Typography></CardContent></Card></Grid>
            </Grid>

            <Paper sx={{ width: '100%', overflow: 'hidden' }}>
                <Toolbar sx={{ pl: { sm: 2 }, pr: { xs: 1, sm: 1 }, ...(selected.length > 0 && { bgcolor: 'primary.lighter' }) }}>
                    {selected.length > 0 ? (
                        <Typography sx={{ flex: '1 1 100%' }} color="inherit" variant="subtitle1">{selected.length}개 선택됨</Typography>
                    ) : (
                        <Box sx={{ flex: '1 1 100%', display: 'flex', gap: 2, alignItems: 'center' }}>
                            <TextField label="신고 사유 검색" variant="outlined" size="small" defaultValue={searchTerm} onChange={(e) => setDebouncedSearchTerm(e.target.value)} InputProps={{ endAdornment: <SearchIcon /> }} />
                            <FormControl size="small" sx={{ minWidth: 120 }}><InputLabel>상태</InputLabel><Select value={statusFilter} label="상태" onChange={(e) => handleFilterChange('status', e.target.value)}><MenuItem value="ALL">전체</MenuItem><MenuItem value="PENDING">처리 대기</MenuItem><MenuItem value="RESOLVED">처리 완료</MenuItem></Select></FormControl>
                            <FormControl size="small" sx={{ minWidth: 120 }}><InputLabel>유형</InputLabel><Select value={typeFilter} label="유형" onChange={(e) => handleFilterChange('type', e.target.value)}><MenuItem value="ALL">전체</MenuItem><MenuItem value="REVIEW">리뷰</MenuItem><MenuItem value="COMMENT">댓글</MenuItem></Select></FormControl>
                        </Box>
                    )}
                    {selected.length > 0 && <Tooltip title="선택 항목 일괄 처리"><Button variant="contained" startIcon={<CheckCircleIcon />} onClick={() => handleResolveReports(selected)}>일괄 처리</Button></Tooltip>}
                </Toolbar>

                <TableContainer sx={{ maxHeight: 600, position: 'relative' }}>
                    <Table stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell />
                                <TableCell padding="checkbox"><Checkbox indeterminate={selected.length > 0 && selected.length < reports.length} checked={reports.length > 0 && selected.length === reports.length} onChange={handleSelectAllClick} /></TableCell>
                                <TableCell>ID</TableCell><TableCell>유형</TableCell><TableCell>대상 ID</TableCell><TableCell>신고자</TableCell><TableCell>신고 사유</TableCell><TableCell>상태</TableCell><TableCell>신고일</TableCell><TableCell align="center">처리 액션</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {loading ? <TableSkeleton /> : (reports.length === 0 ? (
                                <TableRow><TableCell colSpan={10} align="center"><Box sx={{ p: 4 }}><ReportOffIcon sx={{ fontSize: 48, color: 'text.disabled' }} /><Typography>표시할 신고 내역이 없습니다.</Typography></Box></TableCell></TableRow>
                            ) : (
                                reports.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((report) => {
                                    const isItemSelected = isSelected(report.id);
                                    const isPending = report.status === 'PENDING';
                                    const targetId = `${report.type}-${report.content?.id}`;
                                    const count = reportCounts[targetId] || 1;

                                    return (
                                        <React.Fragment key={report.id}>
                                            <TableRow hover selected={isItemSelected} sx={{ ...(isPending && { bgcolor: 'warning.lighter' }) }}>
                                                <TableCell><IconButton size="small" onClick={() => setExpandedRowId(expandedRowId === report.id ? null : report.id)}>{expandedRowId === report.id ? <KeyboardArrowUpIcon /> : <KeyboardArrowDownIcon />}</IconButton></TableCell>
                                                <TableCell padding="checkbox"><Checkbox checked={isItemSelected} onChange={(event) => handleCheckboxClick(event, report.id)} /></TableCell>
                                                <TableCell>{report.id}</TableCell>
                                                <TableCell>{report.type === 'REVIEW' ? '리뷰' : '댓글'}</TableCell>
                                                <TableCell>
                                                    <Badge badgeContent={count} color="error" invisible={count < 2} sx={{ cursor: 'pointer' }} onClick={() => handleOpenGroupedModal(report)}>
                                                        <Button component={RouterLink} to={`/reviews#review-${report.content?.parentReviewId ?? report.content?.id}`} target="_blank" size="small">{report.content?.id}</Button>
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>{report.reporterUsername}</TableCell>
                                                <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{report.reason}</TableCell>
                                                <TableCell><Chip label={report.status} color={isPending ? 'warning' : 'success'} size="small" icon={isPending ? <PendingActionsIcon /> : <CheckCircleIcon />} /></TableCell>
                                                <TableCell>{format(new Date(report.createdAt), 'yy-MM-dd HH:mm')}</TableCell>
                                                <TableCell align="center">
                                                    <Tooltip title="내용 보기"><IconButton size="small" onClick={() => { setCurrentItem(report); setModalState(prev => ({ ...prev, content: true })); }}><VisibilityIcon /></IconButton></Tooltip>
                                                    {isPending && <Tooltip title="처리 완료"><IconButton size="small" color="success" onClick={() => handleResolveReports([report.id])}><CheckCircleIcon /></IconButton></Tooltip>}
                                                    <Tooltip title="콘텐츠 삭제"><IconButton size="small" color="error" onClick={() => { setCurrentItem(report); setDialogAction('delete'); setModalState(prev => ({ ...prev, confirm: true })); }}><DeleteForeverIcon /></IconButton></Tooltip>
                                                </TableCell>
                                            </TableRow>
                                            <TableRow>
                                                <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={10}>
                                                    <Collapse in={expandedRowId === report.id} timeout="auto" unmountOnExit>
                                                        <Box sx={{ margin: 1, p: 2, bgcolor: 'grey.100', borderRadius: 1 }}>
                                                            <Typography variant="h6" gutterBottom>상세 정보 및 처리</Typography>
                                                                    <Grid container spacing={2}>
                                                                <Grid item xs={12} lg={8}>
                                                                    <Typography variant="body2"><strong>신고된 사용자:</strong> {report.content?.authorUsername}</Typography>
                                                                    <Box sx={{ mt: 2 }}>
                                                                        <Tooltip title="사용자에게 경고 보내기"><Button variant="outlined" size="small" startIcon={<WarningAmberIcon />} onClick={async () => {
                                                                                try {
                                                                                    const url = `${API_BASE}/api/admin/reports/${report.id}/warn`;
                                                                                    const init = { method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify({ message: '관리자 경고: 규정 위반' }) };
                                                                                    console.debug('WARN request', url, init);
                                                                                    const res = await fetch(url, init);
                                                                                    const text = await res.text();
                                                                                    console.debug('WARN response', res.status, res.headers, text);
                                                                                    if (!res.ok) {
                                                                                        console.error('warn failed', res.status, text);
                                                                                        setSnackbar({ open: true, message: `경고 실패: ${res.status} ${text}`, severity: 'error' });
                                                                                        return;
                                                                                    }
                                                                                    setSnackbar({ open: true, message: '경고가 발송되었으며 메모에 기록되었습니다.', severity: 'success' });
                                                                                } catch (err) {
                                                                                    console.error('warn error', err);
                                                                                    setSnackbar({ open: true, message: `경고 발송 중 오류: ${err.message || err}`, severity: 'error' });
                                                                                }
                                                                            }}>사용자 경고</Button></Tooltip>
                                                                        <Tooltip title={report.content?.authorIsAdmin ? '관리자가 작성한 콘텐츠는 정지할 수 없습니다' : '사용자 계정 정지'}>
                                                                            <span>
                                                                                <Button disabled={!!report.content?.authorIsAdmin} variant="contained" color="error" size="small" startIcon={<BlockIcon />} sx={{ ml: 1 }} onClick={async () => {
                                                                                try {
                                                                                    const url = `${API_BASE}/api/admin/reports/${report.id}/suspend`;
                                                                                    const init = { method: 'POST', headers: { 'Authorization': `Bearer ${token}` } };
                                                                                    console.debug('SUSPEND request', url, init);
                                                                                    const res = await fetch(url, init);
                                                                                    const text = await res.text();
                                                                                    console.debug('SUSPEND response', res.status, res.headers, text);
                                                                                    if (!res.ok) {
                                                                                        console.error('suspend failed', res.status, text);
                                                                                        setSnackbar({ open: true, message: `정지 실패: ${res.status} ${text}`, severity: 'error' });
                                                                                        return;
                                                                                    }
                                                                                    setSnackbar({ open: true, message: '사용자가 정지 처리되었습니다.', severity: 'success' });
                                                                                } catch (err) {
                                                                                    console.error('suspend error', err);
                                                                                    setSnackbar({ open: true, message: `정지 중 오류: ${err.message || err}`, severity: 'error' });
                                                                                }
                                                                            }}>사용자 정지</Button>
                                                                            </span>
                                                                        </Tooltip>
                                                                        <Tooltip title="사용자 정지 해제"><Button variant="outlined" size="small" startIcon={<GroupIcon />} sx={{ ml: 1 }} onClick={async () => {
                                                                                try {
                                                                                    const url = `${API_BASE}/api/admin/reports/${report.id}/unsuspend`;
                                                                                    const init = { method: 'POST', headers: { 'Authorization': `Bearer ${token}` } };
                                                                                    console.debug('UNSUSPEND request', url, init);
                                                                                    const res = await fetch(url, init);
                                                                                    const text = await res.text();
                                                                                    console.debug('UNSUSPEND response', res.status, res.headers, text);
                                                                                    if (!res.ok) {
                                                                                        console.error('unsuspend failed', res.status, text);
                                                                                        setSnackbar({ open: true, message: `정지 해제 실패: ${res.status} ${text}`, severity: 'error' });
                                                                                        return;
                                                                                    }
                                                                                    setSnackbar({ open: true, message: '사용자 정지 해제 완료', severity: 'success' });
                                                                                } catch (err) {
                                                                                    console.error('unsuspend error', err);
                                                                                    setSnackbar({ open: true, message: `정지 해제 중 오류: ${err.message || err}`, severity: 'error' });
                                                                                }
                                                                            }}>정지 해제</Button></Tooltip>
                                                                    </Box>
                                                                </Grid>
                                                                <Grid item xs={12} lg={4}>
                                                                    <TextField
                                                                        label="관리자 메모"
                                                                        multiline rows={3}
                                                                        fullWidth variant="outlined"
                                                                        size="small"
                                                                        value={noteEdits[report.id] ?? ''}
                                                                        inputProps={{ maxLength: NOTE_MAX }}
                                                                        onChange={(e) => {
                                                                            const note = e.target.value;
                                                                            setNoteEdits(prev => ({ ...prev, [report.id]: note }));
                                                                            // debounce-like autosave handled below via effect
                                                                        }}
                                                                    />
                                                                    <Box sx={{ display: 'flex', gap: 1, mt: 1, alignItems: 'center' }}>
                                                                        <Typography variant="caption">{(noteEdits[report.id] || '').length}/{NOTE_MAX}</Typography>
                                                                        <Box sx={{ flex: 1 }} />
                                                                        <Box sx={{ display: 'flex', gap: 1 }}>
                                                                            <Button size="small" variant="outlined" onClick={() => {
                                                                                // revert
                                                                                setNoteEdits(prev => ({ ...prev, [report.id]: report.adminNote || '' }));
                                                                                setSavingStatus(prev => ({ ...prev, [report.id]: 'idle' }));
                                                                            }}>취소</Button>
                                                                            <Button size="small" variant="contained" onClick={async () => {
                                                                                const current = noteEdits[report.id] ?? '';
                                                                                setSavingStatus(prev => ({ ...prev, [report.id]: 'saving' }));
                                                                                try {
                                                                                    const res = await fetch(`${API_BASE}/api/admin/reports/${report.id}/note`, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify({ note: current }) });
                                                                                    const text = await res.text();
                                                                                    if (!res.ok) { console.error('save note failed', res.status, text); setSnackbar({ open: true, message: `메모 저장 실패: ${res.status} ${text}`, severity: 'error' }); setSavingStatus(prev => ({ ...prev, [report.id]: 'error' })); return; }
                                                                                    // reflect to reports state
                                                                                    setReports(prev => prev.map(r => r.id === report.id ? { ...r, adminNote: current } : r));
                                                                                    setSavingStatus(prev => ({ ...prev, [report.id]: 'saved' }));
                                                                                    setSnackbar({ open: true, message: '메모가 저장되었습니다.', severity: 'success' });
                                                                                } catch (err) {
                                                                                    console.error('save note error', err);
                                                                                    setSavingStatus(prev => ({ ...prev, [report.id]: 'error' }));
                                                                                    setSnackbar({ open: true, message: '메모 저장에 실패했습니다.', severity: 'error' });
                                                                                }
                                                                            }}>메모 저장</Button>
                                                                        </Box>
                                                                    </Box>
                                                                </Grid>
                                                            </Grid>
                                                        </Box>
                                                    </Collapse>
                                                </TableCell>
                                            </TableRow>
                                        </React.Fragment>
                                    );
                                })
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
                <TablePagination rowsPerPageOptions={[10, 25, 100]} component="div" count={reports.length} rowsPerPage={rowsPerPage} page={page} onPageChange={handleChangePage} onRowsPerPageChange={handleChangeRowsPerPage} />
            </Paper>

            <Dialog open={modalState.content} onClose={() => setModalState(prev => ({ ...prev, content: false }))}><DialogTitle>신고된 콘텐츠</DialogTitle><DialogContent><DialogContentText>{currentItem?.content?.text ?? '콘텐츠 정보 없음'}</DialogContentText></DialogContent><DialogActions><Button onClick={() => setModalState(prev => ({ ...prev, content: false }))}>닫기</Button></DialogActions></Dialog>
            <Dialog open={modalState.confirm} onClose={() => setModalState(prev => ({ ...prev, confirm: false }))}><DialogTitle>작업 확인</DialogTitle><DialogContent><DialogContentText>{`정말로 이 작업을 실행하시겠습니까? (대상: ID ${currentItem?.id})`}</DialogContentText></DialogContent><DialogActions><Button onClick={() => setModalState(prev => ({ ...prev, confirm: false }))}>취소</Button><Button onClick={handleConfirmAction} color="error">실행</Button></DialogActions></Dialog>
            <Dialog open={modalState.group} onClose={() => setModalState(prev => ({ ...prev, group: false }))} maxWidth="md"><DialogTitle>유사 신고 목록 (대상 ID: {groupedReports[0]?.content?.id})</DialogTitle><DialogContent><List>{groupedReports.map(r => <ListItem key={r.id} divider><ListItemText primary={`신고자: ${r.reporterUsername} (${format(new Date(r.createdAt), 'yy-MM-dd')})`} secondary={`사유: ${r.reason}`} /></ListItem>)}</List></DialogContent><DialogActions><Button onClick={() => setModalState(prev => ({ ...prev, group: false }))}>닫기</Button></DialogActions></Dialog>
        </Box>
    );
};

export default AdminReports;