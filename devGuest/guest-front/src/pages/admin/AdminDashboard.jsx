import { useState, useEffect, useMemo } from 'react'
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  Chip,
  Paper,
  Divider,
  Button,
  Select,
  MenuItem,
  FormControl,
  // Avatar, // StatCard 컴포넌트로 이동
  Skeleton,
  TextField,
  IconButton
} from '@mui/material'
import {
  Bed as BedIcon,
  Event as CalendarIcon,
  TrendingUp as TrendingUpIcon,
  Schedule as ClockIcon,
  AttachMoney as DollarSignIcon,
  Edit as EditIcon,
  Save as SaveIcon,
  Cancel as CancelIcon
} from '@mui/icons-material'
import {
  Done as DoneIcon
} from '@mui/icons-material'
import { dashboardService } from '../../services/hotelService'
import { roomService } from '../../services/roomService'
import { apiGet } from '../../services/api'
import { calculateRoomStatusSummary, getStatusLabel, getRoomStatusColor, getAllRoomStatuses } from '../../utils/roomStatusUtils'
import dayjs from 'dayjs'

// 주요 지표 카드 컴포넌트
const StatCard = ({ title, value, icon: Icon, color = '#212121', isLoading }) => (
  <Card
    sx={{
      height: '100%',
      background: 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
      boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
      borderRadius: 2,
      transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
      '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: '0 8px 30px rgba(0,0,0,0.15)'
      }
    }}
  >
    <CardContent sx={{ p: 3 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            {title}
          </Typography>
          {isLoading ? (
            <Skeleton variant="text" width={100} height={32} />
          ) : (
            <Typography variant="h4" sx={{ fontWeight: 'bold', color: color }}>
              {value}
            </Typography>
          )}
        </Box>
        <Box
          sx={{
            bgcolor: color + '20',
            width: 56,
            height: 56,
            borderRadius: 2,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            '& .MuiSvgIcon-root': { color: color, fontSize: '1.8rem' }
          }}
        >
          {isLoading ? <Skeleton variant="circular" width={28} height={28} /> : <Icon />}
        </Box>
      </Box>
    </CardContent>
  </Card>
);

const Dashboard = () => {
  const [stats, setStats] = useState({})
  const [todayActivities, setTodayActivities] = useState({ checkIns: [], checkOuts: [] })
  const [roomStatusSummary, setRoomStatusSummary] = useState({})
  const [loading, setLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState('daily')
  const [periodicalStats, setPeriodicalStats] = useState({
    totalRevenue: 0,
    totalReservations: 0,
    averageDailyRate: 0,
    occupancyRate: 0
  })
  const [isPeriodStatsLoading, setIsPeriodStatsLoading] = useState(false)
  const [rooms, setRooms] = useState([])
  const [todayReservations, setTodayReservations] = useState([])
  const [memo, setMemo] = useState('')
  const [isEditingMemo, setIsEditingMemo] = useState(false)
  const [tempMemo, setTempMemo] = useState('')

  useEffect(() => {
    loadDashboardData()
    // 로컬 스토리지에서 메모 로드
    const savedMemo = localStorage.getItem('adminDashboardMemo')
    if (savedMemo) {
      setMemo(savedMemo)
    }
  }, [])

  useEffect(() => {
    const fetchPeriodStats = async () => {
      setIsPeriodStatsLoading(true)
      try {
        // dashboardService에 getPeriodStats(period) 함수가 있다고 가정합니다.
        // 이 함수는 '/stats?period=daily' 와 같은 형태로 API를 호출해야 합니다.
        const response = await dashboardService.getPeriodStats(selectedPeriod)
        setPeriodicalStats(response.data || response)
      } catch (error) {
        console.error(`${selectedPeriod} 통계 데이터 로드 실패:`, error)
        setPeriodicalStats({
          totalRevenue: 0,
          totalReservations: 0,
          averageDailyRate: 0,
          occupancyRate: 0
        })
      } finally {
        setIsPeriodStatsLoading(false)
      }
    }
    fetchPeriodStats()
  }, [selectedPeriod])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      const today = dayjs().format('YYYY-MM-DD');

      const [statsRes, activitiesRes, roomsRes, reservationsRes] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getTodayActivities(),
        roomService.getAllRoomsList(),
        apiGet(`/reservations/date?date=${today}`)
      ])

      console.log('Stats Response:', statsRes)
      console.log('Activities Response:', activitiesRes)
      console.log('Rooms Response:', roomsRes)
      console.log('Reservations Response:', reservationsRes)

      setStats(statsRes.data || statsRes || {})
  const activitiesData = activitiesRes.data || activitiesRes || { checkIns: [], checkOuts: [] };
  // completed 필드가 없을 경우 기본값 설정
  activitiesData.checkIns = (activitiesData.checkIns || []).map(a => ({ completed: false, ...a }));
  activitiesData.checkOuts = (activitiesData.checkOuts || []).map(a => ({ completed: false, ...a }));
  setTodayActivities(activitiesData)

      // 객실 데이터 설정
      const roomsData = Array.isArray(roomsRes) ? roomsRes : (roomsRes.data || []);
      setRooms(roomsData);

      // 오늘 예약 데이터 설정
      const reservationsData = reservationsRes || [];
      setTodayReservations(reservationsData);

      // 실시간 객실 상태 요약 계산
      const calculatedRoomStatus = calculateRoomStatusSummary(roomsData, reservationsData);
      setRoomStatusSummary(calculatedRoomStatus);

      console.log('Calculated room status summary:', calculatedRoomStatus)
      console.log('Set todayActivities:', activitiesRes.data || activitiesRes || { checkIns: [], checkOuts: [] })
    } catch (error) {
      console.error('대시보드 데이터 로드 실패:', error)
      // 에러 발생 시 기본값 설정
      setStats({})
      setTodayActivities({ checkIns: [], checkOuts: [] })
      setRoomStatusSummary({})
      setRooms([])
      setTodayReservations([])
    } finally {
      setLoading(false)
    }
  }

  // 메모 관련 함수
  const handleEditMemo = () => {
    setTempMemo(memo)
    setIsEditingMemo(true)
  }

  const handleSaveMemo = () => {
    setMemo(tempMemo)
    localStorage.setItem('adminDashboardMemo', tempMemo)
    setIsEditingMemo(false)
  }

  const handleCancelMemo = () => {
    setTempMemo('')
    setIsEditingMemo(false)
  }

  // 오늘의 활동: 체크인/체크아웃 완료 토글
  const toggleActivityCompleted = async (type, index) => {
    // type: 'checkIn' | 'checkOut'
    setTodayActivities(prev => {
      const next = { ...prev }
      const key = type === 'checkIn' ? 'checkIns' : 'checkOuts'
      next[key] = (next[key] || []).map((item, idx) => idx === index ? { ...item, completed: !item.completed } : item)
      return next
    })

    // 서버에 상태 반영이 필요하면 여기에서 API 호출
    // 예시: 예약 리소스에 `completed` 필드 업데이트 (엔드포인트는 실제 API에 맞춰 수정 필요)
    // const reservation = todayActivities[type === 'checkIn' ? 'checkIns' : 'checkOuts'][index]
    // if (reservation?.id) {
    //   try {
    //     await apiPut(`/reservations/${reservation.id}`, { completed: !reservation.completed })
    //   } catch (err) {
    //     console.error('완료 토글 서버 업데이트 실패:', err)
    //     // 실패 시 로컬 상태 롤백(선택 사항)
    //   }
    // }
  }

  if (loading) {
    return (
      <Box
        sx={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f5f5f5'
        }}
      >
        <Typography variant="h6" color="text.secondary">
          대시보드 데이터를 불러오는 중입니다...
        </Typography>
      </Box>
      // 또는 스켈레톤 로더를 전체 페이지에 적용할 수도 있습니다.
      // <Container maxWidth="xl"><Skeleton variant="rectangular" width="100%" height="80vh" /></Container>
    )
  }

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f5f5f5', py: 4 }}>
      <Container maxWidth="xl">
        <Box sx={{ mb: 4 }}>
          <Typography variant="h3" component="h1" sx={{ fontWeight: 'bold', color: '#212121', mb: 1 }}>
            관리 대시보드
          </Typography>
          <Typography variant="body1" color="text.secondary">
            호텔 운영 현황과 분석 데이터를 한눈에 확인하세요
          </Typography>
        </Box>

        {/* 기간 선택 */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>기간 선택:</Typography>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <Select
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                >
                  <MenuItem value="daily">일간</MenuItem>
                  <MenuItem value="weekly">주간</MenuItem>
                  <MenuItem value="monthly">월간</MenuItem>
                  <MenuItem value="yearly">연간</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </CardContent>
        </Card>

        {/* 주요 지표 요약 */}
        <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#212121', mb: 3 }}>
          주요 지표 현황
        </Typography>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="총 매출"
              value={`₩${periodicalStats.totalRevenue.toLocaleString()}`}
              icon={DollarSignIcon}
              color="#3498db"
              isLoading={isPeriodStatsLoading}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="총 예약 건수"
              value={periodicalStats.totalReservations.toString()}
              icon={CalendarIcon}
              color="#27ae60"
              isLoading={isPeriodStatsLoading}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="일평균 매출"
              value={`₩${periodicalStats.averageDailyRate.toLocaleString()}`}
              icon={TrendingUpIcon}
              color="#f39c12"
              isLoading={isPeriodStatsLoading}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <StatCard
              title="평균 점유율"
              value={`${periodicalStats.occupancyRate}%`}
              icon={BedIcon}
              color="#9b59b6"
              isLoading={isPeriodStatsLoading}
            />
          </Grid>
        </Grid>

        <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#212121', mb: 3 }}>
          실시간 정보
        </Typography>

        <Box sx={{ display: 'flex', gap: 3, alignItems: 'stretch', flexWrap: 'wrap' }}>
          {/* 오늘의 활동 */}
          <Box sx={{ flex: { xs: '0 0 100%', md: '1 1 0%' }, minWidth: 0 }}>
            <Card
              sx={{
                height: '100%',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                borderRadius: 2,
                // 데스크톱에서 카드 높이 제한
                maxHeight: { xs: 'auto', md: 420 }
              }}
            >
              <CardContent sx={{ p: 3, overflow: { xs: 'visible', md: 'auto' } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <ClockIcon sx={{ mr: 1, color: '#212121' }} />
                  <Typography variant="h6" component="h2" sx={{ fontWeight: 'bold' }}>
                    오늘의 활동
                  </Typography>
                </Box>

                <Box sx={{ mb: 3 }}>
                  <Typography variant="subtitle1" sx={{ fontWeight: 'medium', mb: 2, color: '#212121' }}>
                    체크인 예정 ({(todayActivities?.checkIns || []).length}건)
                  </Typography>
                  {(() => {
                    console.log('Rendering checkIns:', todayActivities?.checkIns);
                    console.log('checkIns length:', (todayActivities?.checkIns || []).length);
                    return (todayActivities?.checkIns || []).length > 0 ? (
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        {(todayActivities.checkIns || []).map((reservation, index) => {
                          console.log('Rendering reservation:', reservation);
                          return (
                            <Paper
                              key={index}
                              sx={{
                                p: 2,
                                backgroundColor: reservation.completed ? '#f0f0f0' : '#e8f5e8',
                                borderLeft: `4px solid ${reservation.completed ? '#9e9e9e' : '#2e7d32'}`,
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center'
                              }}
                            >
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Typography sx={{ fontWeight: 'medium', textDecoration: reservation.completed ? 'line-through' : 'none', color: reservation.completed ? 'text.secondary' : 'text.primary' }}>
                                  {reservation.guestName || '알 수 없음'}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                  객실 {reservation.roomNumber || '미정'}
                                </Typography>
                              </Box>
                              <IconButton size="small" color={reservation.completed ? 'success' : 'default'} onClick={() => toggleActivityCompleted('checkIn', index)}>
                                {reservation.completed ? <DoneIcon /> : <DoneIcon sx={{ opacity: 0.25 }} />}
                              </IconButton>
                            </Paper>
                          );
                        })}
                      </Box>
                    ) : (
                      <Typography color="text.secondary">체크인 예정이 없습니다.</Typography>
                    );
                  })()}
                </Box>

                <Divider sx={{ my: 2 }} />

                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 'medium', mb: 2, color: '#212121' }}>
                    체크아웃 예정 ({(todayActivities?.checkOuts || []).length}건)
                  </Typography>
                  {(todayActivities?.checkOuts || []).length > 0 ? (
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      {(todayActivities.checkOuts || []).map((reservation, index) => (
                        <Paper
                          key={index}
                          sx={{
                            p: 2,
                            backgroundColor: reservation.completed ? '#f0f0f0' : '#e3f2fd',
                            borderLeft: `4px solid ${reservation.completed ? '#9e9e9e' : '#1976d2'}`,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                          }}
                        >
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Typography sx={{ fontWeight: 'medium', textDecoration: reservation.completed ? 'line-through' : 'none', color: reservation.completed ? 'text.secondary' : 'text.primary' }}>
                              {reservation.guestName || '알 수 없음'}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              객실 {reservation.roomNumber || '미정'}
                            </Typography>
                          </Box>
                          <IconButton size="small" color={reservation.completed ? 'success' : 'default'} onClick={() => toggleActivityCompleted('checkOut', index)}>
                            {reservation.completed ? <DoneIcon /> : <DoneIcon sx={{ opacity: 0.25 }} />}
                          </IconButton>
                        </Paper>
                      ))}
                    </Box>
                  ) : (
                    <Typography color="text.secondary">체크아웃 예정이 없습니다.</Typography>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Box>

          {/* 객실 상태 요약 */}
          <Box sx={{ flex: { xs: '0 0 100%', md: '1 1 0%' }, minWidth: 0 }}>
            <Card
              sx={{
                height: '100%',
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                borderRadius: 2,
                maxHeight: { xs: 'auto', md: 420 }
              }}
            >
              <CardContent sx={{ p: 3, overflow: { xs: 'visible', md: 'auto' } }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
                  <BedIcon sx={{ mr: 1, color: '#212121' }} />
                  <Typography variant="h6" component="h2" sx={{ fontWeight: 'bold' }}>
                    객실 상태 요약
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                  {getAllRoomStatuses().map((status) => {
                    const count = roomStatusSummary[status] || 0;
                    const colors = getRoomStatusColor(status);
                    console.log('Rendering status:', status, 'count:', count);
                    return (
                      <Box key={status} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Chip
                          label={getStatusLabel(status)}
                          sx={{
                            backgroundColor: colors.bgColor,
                            color: colors.color,
                            fontWeight: 'medium'
                          }}
                        />
                        <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#212121' }}>
                          {count}개
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>

                {(roomStatusSummary.totalRooms > 0 || stats.totalRooms > 0) && (
                  <Box sx={{ mt: 3, pt: 3, borderTop: '1px solid #e0e0e0' }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="body2" color="text.secondary">점유율</Typography>
                      <Typography variant="body2" color="text.secondary">{(roomStatusSummary.occupancyRate ?? stats.occupancyRate ?? 0)}%</Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={(roomStatusSummary.occupancyRate ?? stats.occupancyRate ?? 0)}
                      sx={{
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: '#e0e0e0',
                        '& .MuiLinearProgress-bar': {
                          borderRadius: 4,
                          backgroundColor: '#1976d2'
                        }
                      }}
                    />
                  </Box>
                )}
              </CardContent>
            </Card>
          </Box>
        </Box>
        
        {/* 메모장 */}
        <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#212121', mb: 3, mt: 5 }}>
          관리자 메모
        </Typography>
        <Card>
          <CardContent>
            {isEditingMemo ? (
              <Box>
                <TextField
                  fullWidth
                  multiline
                  rows={6}
                  value={tempMemo}
                  onChange={(e) => setTempMemo(e.target.value)}
                  placeholder="중요 사항이나 인수인계 내용을 기록하세요."
                  variant="outlined"
                />
                <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end', gap: 1 }}>
                  <Button
                    variant="outlined"
                    onClick={handleCancelMemo}
                    startIcon={<CancelIcon />}
                  >
                    취소
                  </Button>
                  <Button
                    variant="contained"
                    onClick={handleSaveMemo}
                    startIcon={<SaveIcon />}
                  >
                    저장
                  </Button>
                </Box>
              </Box>
            ) : (
              <Box>
                <Typography
                  variant="body1"
                  sx={{ whiteSpace: 'pre-wrap', minHeight: 150, color: memo ? 'text.primary' : 'text.secondary' }}
                >
                  {memo || '메모 내용이 없습니다.'}
                </Typography>
                <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
                  <IconButton onClick={handleEditMemo} color="primary">
                    <EditIcon /> {/** 메모가 없을 때 '작성' 아이콘을 보여주는 것도 좋은 방법입니다. */}
                  </IconButton>
                </Box>
              </Box>
            )}
          </CardContent>
        </Card>
      </Container>
    </Box>
  )
}

export default Dashboard
