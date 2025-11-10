import { useState, useEffect } from 'react'
import {
  Box,
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Paper,
  IconButton,
  InputAdornment,
  Avatar,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  CircularProgress,
  Alert
} from '@mui/material'
import {
  Add as PlusIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as TrashIcon,
  Visibility as EyeIcon,
  Phone as PhoneIcon,
  Email as MailIcon,
  LocationOn as MapPinIcon,
  Event as CalendarIcon,
  Person as UserIcon,
  CreditCard as CreditCardIcon
} from '@mui/icons-material'
import { guestService } from '../../services/hotelService'
import { apiGet } from '../../services/api' // apiGet 임포트 추가
import dayjs from 'dayjs' // dayjs 임포트 추가

const Guests = () => {
  const [guests, setGuests] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [vipFilter, setVipFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  // 수정/삭제 다이얼로그 관련 상태
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedGuest, setSelectedGuest] = useState(null)
  const [editFormData, setEditFormData] = useState({
    name: '',
    email: '',
    phone: ''
  })

  // 고객 데이터 가져오기
  useEffect(() => {
    const fetchGuests = async () => {
      try {
        setLoading(true)
        setError(null)
        // 1. guestService.getAllGuests()를 호출하여 모든 예약 기반의 고객 목록을 가져옵니다.
        const allGuestsResponse = await guestService.getAllGuests()
        let allGuestsData = allGuestsResponse.data || []

        // 2. 오늘 날짜의 예약을 별도로 가져옵니다.
        const today = dayjs().format('YYYY-MM-DD')
        const todayReservations = await apiGet(`/reservations/date?date=${today}`)

        // 3. 오늘 예약 정보를 기반으로 currentReservation을 재설정합니다.
        const todayReservationsByGuest = (todayReservations || []).reduce((acc, res) => {
          const guestName = res.guestName || `Unknown-${res.id}`
          // 체크아웃되지 않은 오늘 예약 중 가장 최신 예약을 할당합니다.
          if (res.status !== 'CHECKOUT') {
            acc[guestName] = res
          }
          return acc
        }, {})

        allGuestsData = allGuestsData.map(guest => ({
          ...guest,
          currentReservation: todayReservationsByGuest[guest.name] || guest.currentReservation
        }))

        setGuests(allGuestsData)
      } catch (err) {
        console.error('Failed to fetch guests:', err)
        setError('고객 정보를 불러오는데 실패했습니다.')
      } finally {
        setLoading(false)
      }
    }

    fetchGuests()
  }, [])

  // VIP 레벨 결정 함수
  const calculateVipLevel = (totalReservations) => {
    if (totalReservations >= 10) return 'Platinum'
    if (totalReservations >= 5) return 'Gold'
    if (totalReservations >= 2) return 'Silver'
    return 'Bronze'
  }

  // 고객 데이터에 VIP 레벨 추가
  const guestsWithVip = guests.map(guest => ({
    ...guest,
    vipLevel: guest.vipLevel || calculateVipLevel(guest.totalReservations),
    totalSpent: guest.totalSpent || guest.totalReservations * 150000 // 추정 평균 숙박비
  }))

  const filteredGuests = guestsWithVip.filter(guest => {
    const matchesSearch = guest.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (guest.email && guest.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
      guest.phone.includes(searchTerm)
    const matchesVip = vipFilter === 'all' || guest.vipLevel === vipFilter
    const matchesStatus = statusFilter === 'all' ||
      (statusFilter === 'current' && guest.currentReservation) ||
      (statusFilter === 'past' && !guest.currentReservation)

    return matchesSearch && matchesVip && matchesStatus
  })

  // 수정 다이얼로그 열기
  const handleEditClick = (guest) => {
    setSelectedGuest(guest)
    setEditFormData({
      name: guest.name || '',
      email: guest.email || '',
      phone: guest.phone || ''
    })
    setEditDialogOpen(true)
  }

  // 삭제 다이얼로그 열기
  const handleDeleteClick = (guest) => {
    setSelectedGuest(guest)
    setDeleteDialogOpen(true)
  }

  // 고객 정보 수정
  const handleUpdateGuest = async () => {
    if (!selectedGuest) return

    console.log('Selected guest for update:', selectedGuest)

    if (!selectedGuest.userId) {
      alert(`이 고객은 사용자 계정이 없어 개인정보를 수정할 수 없습니다.\n고객명: ${selectedGuest.name}\n\n※ 예약 정보만 있고 회원가입하지 않은 고객입니다.`)
      return
    }

    try {
      setLoading(true)
      await guestService.updateGuest(selectedGuest.userId, editFormData)

      // 성공 시 목록 새로고침
      const response = await guestService.getAllGuests()
      setGuests(response.data || [])

      setEditDialogOpen(false)
      setSelectedGuest(null)
      alert('고객 정보가 수정되었습니다.')
    } catch (error) {
      console.error('Failed to update guest:', error)
      alert('고객 정보 수정에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  // 고객 삭제
  const handleDeleteGuest = async () => {
    if (!selectedGuest) return

    console.log('Selected guest for delete:', selectedGuest)

    try {
      setLoading(true)

      if (selectedGuest.userId) {
        // 사용자 계정이 있는 경우: 사용자 계정 삭제
        console.log('Deleting user account with userId:', selectedGuest.userId)
        await guestService.deleteGuest(selectedGuest.userId)
      } else {
        // 사용자 계정이 없는 경우: 고객명으로 모든 예약 삭제
        console.log('Deleting reservations for guest:', selectedGuest.name)
        await guestService.deleteGuestByName(selectedGuest.name)
      }

      // 성공 시 목록 새로고침
      const response = await guestService.getAllGuests()
      setGuests(response.data || [])

      setDeleteDialogOpen(false)
      setSelectedGuest(null)

      if (selectedGuest.userId) {
        alert('고객 계정이 삭제되었습니다.')
      } else {
        alert('고객의 모든 예약이 삭제되었습니다.')
      }
    } catch (error) {
      console.error('Failed to delete guest:', error)
      alert('고객 삭제에 실패했습니다.')
    } finally {
      setLoading(false)
    }
  }

  const getVipLevelColor = (level) => {
    switch (level) {
      case 'Platinum': return '#9b59b6'
      case 'Gold': return '#f39c12'
      case 'Silver': return '#95a5a6'
      case 'Bronze': return '#d35400'
      default: return '#7f8c8d'
    }
  }

  const guestStats = {
    total: guestsWithVip.length,
    current: guestsWithVip.filter(g => g.currentReservation).length,
    vip: guestsWithVip.filter(g => ['Platinum', 'Gold'].includes(g.vipLevel || calculateVipLevel(g.totalReservations))).length,
    totalRevenue: guestsWithVip.reduce((sum, g) => sum + (g.totalSpent || 0), 0)
  }

  // 로딩 상태 처리
  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', backgroundColor: '#f5f5f5', py: 4, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <CircularProgress size={60} />
      </Box>
    )
  }

  // 에러 상태 처리
  if (error) {
    return (
      <Box sx={{ minHeight: '100vh', backgroundColor: '#f5f5f5', py: 4 }}>
        <Container maxWidth="xl">
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
          <Button
            variant="contained"
            onClick={() => window.location.reload()}
            sx={{ mt: 2 }}
          >
            다시 시도
          </Button>
        </Container>
      </Box>
    )
  }

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f5f5f5', py: 4 }}>
      <Container maxWidth="xl">
        <Box sx={{ mb: 4 }}>
          <Typography variant="h3" component="h1" sx={{ fontWeight: 'bold', color: '#212121', mb: 1 }}>
            고객 관리
          </Typography>
          <Typography variant="body1" color="text.secondary">
            호텔 고객 정보를 관리하고 서비스를 제공하세요
          </Typography>
        </Box>

        {/* 고객 통계 */}
        <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#212121', mb: 3 }}>
          고객 현황 통계
        </Typography>
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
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
                      총 고객 수
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#3498db' }}>
                      {guestStats.total}
                    </Typography>
                  </Box>
                  <Avatar
                    sx={{
                      bgcolor: '#3498db20',
                      width: 56,
                      height: 56,
                      '& .MuiSvgIcon-root': { color: '#3498db', fontSize: '1.8rem' }
                    }}
                  >
                    <UserIcon />
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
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
                      현재 투숙 고객
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#27ae60' }}>
                      {guestStats.current}
                    </Typography>
                  </Box>
                  <Avatar
                    sx={{
                      bgcolor: '#27ae6020',
                      width: 56,
                      height: 56,
                      '& .MuiSvgIcon-root': { color: '#27ae60', fontSize: '1.8rem' }
                    }}
                  >
                    <CalendarIcon />
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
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
                      VIP 고객
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#f39c12' }}>
                      {guestStats.vip}
                    </Typography>
                  </Box>
                  <Avatar
                    sx={{
                      bgcolor: '#f39c1220',
                      width: 56,
                      height: 56,
                      '& .MuiSvgIcon-root': { color: '#f39c12', fontSize: '1.8rem' }
                    }}
                  >
                    <CreditCardIcon />
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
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
                      총 매출
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#9b59b6' }}>
                      ₩{guestStats.totalRevenue.toLocaleString()}
                    </Typography>
                  </Box>
                  <Avatar
                    sx={{
                      bgcolor: '#9b59b620',
                      width: 56,
                      height: 56,
                      '& .MuiSvgIcon-root': { color: '#9b59b6', fontSize: '1.8rem' }
                    }}
                  >
                    <CreditCardIcon />
                  </Avatar>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* 검색 및 필터 */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
              <TextField
                placeholder="이름, 이메일, 전화번호로 검색..."
                variant="outlined"
                size="small"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
                sx={{ minWidth: 300, flex: 1 }}
              />
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>VIP 등급</InputLabel>
                <Select
                  value={vipFilter}
                  label="VIP 등급"
                  onChange={(e) => setVipFilter(e.target.value)}
                >
                  <MenuItem value="all">전체 등급</MenuItem>
                  <MenuItem value="Platinum">Platinum</MenuItem>
                  <MenuItem value="Gold">Gold</MenuItem>
                  <MenuItem value="Silver">Silver</MenuItem>
                  <MenuItem value="Bronze">Bronze</MenuItem>
                </Select>
              </FormControl>
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel>상태</InputLabel>
                <Select
                  value={statusFilter}
                  label="상태"
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <MenuItem value="all">전체 상태</MenuItem>
                  <MenuItem value="current">현재 투숙</MenuItem>
                  <MenuItem value="past">과거 고객</MenuItem>
                </Select>
              </FormControl>
              <Button
                variant="contained"
                startIcon={<PlusIcon />}
                sx={{ ml: 'auto' }}
              >
                고객 추가
              </Button>
            </Box>
          </CardContent>
        </Card>

        {/* 고객 목록 */}
        <Card>
          <CardContent>
            <Typography variant="h6" component="h2" gutterBottom>
              고객 목록 ({filteredGuests.length}명)
            </Typography>
            <TableContainer component={Paper} sx={{ mt: 2 }}>
              <Table sx={{ minWidth: 650 }}>
                <TableHead>
                  <TableRow>
                    <TableCell>고객정보</TableCell>
                    <TableCell>연락처</TableCell>
                    <TableCell>VIP등급</TableCell>
                    <TableCell>투숙이력</TableCell>
                    <TableCell>현재예약</TableCell>
                    <TableCell>최근방문</TableCell>
                    <TableCell align="center">액션</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredGuests.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                        <Typography variant="body1" color="text.secondary">
                          {guests.length === 0 ? '등록된 고객이 없습니다.' : '검색 조건에 맞는 고객이 없습니다.'}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredGuests.map((guest) => (
                      <TableRow key={guest.id} hover>
                        <TableCell>
                          <Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                              <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                {guest.name}
                              </Typography>
                              {guest.currentReservation && (
                                <Chip
                                  label="투숙중"
                                  size="small"
                                  color="success"
                                  sx={{ fontSize: '0.75rem', height: '20px' }}
                                />
                              )}
                            </Box>
                            <Typography variant="caption" color="text.secondary">
                              {guest.nationality || '정보 없음'} • {guest.birthDate || '생년월일 미등록'}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Box sx={{ fontSize: '0.9rem' }}>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.25 }}>
                              <PhoneIcon sx={{ fontSize: 14 }} />
                              <Typography variant="caption">{guest.phone || 'N/A'}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mb: 0.25 }}>
                              <MailIcon sx={{ fontSize: 14 }} />
                              <Typography variant="caption">{guest.email || 'N/A'}</Typography>
                            </Box>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                              <MapPinIcon sx={{ fontSize: 14 }} />
                              <Typography variant="caption">
                                {guest.address ? guest.address.substring(0, 20) + '...' : '주소 미등록'}
                              </Typography>
                            </Box>
                          </Box>
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={guest.vipLevel}
                            size="small"
                            sx={{
                              backgroundColor: getVipLevelColor(guest.vipLevel) + '20',
                              color: getVipLevelColor(guest.vipLevel),
                              border: `1px solid ${getVipLevelColor(guest.vipLevel)}40`,
                              fontWeight: 'bold'
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                              {guest.totalReservations || 0}회 예약
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              ₩{(guest.totalSpent || 0).toLocaleString()}
                            </Typography>
                          </Box>
                        </TableCell>
                        <TableCell>
                          {guest.currentReservation ? (
                            <Box>
                              <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                                객실 {guest.currentReservation.roomNumber}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {guest.currentReservation.checkIn} ~ {guest.currentReservation.checkOut}
                              </Typography>
                            </Box>
                          ) : (
                            <Typography variant="body2" color="text.secondary">
                              없음
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" color="text.secondary">
                            {guest.lastVisit || 'N/A'}
                          </Typography>
                        </TableCell>
                        <TableCell align="center">
                          <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                            <IconButton size="small" color="primary" title="상세보기">
                              <EyeIcon />
                            </IconButton>
                            <IconButton
                              size="small"
                              color="warning"
                              title={guest.userId ? "사용자 정보 수정" : "회원가입하지 않은 고객 - 수정 불가"}
                              disabled={!guest.userId}
                              onClick={() => handleEditClick(guest)}
                            >
                              <EditIcon />
                            </IconButton>
                            <IconButton
                              size="small"
                              color="error"
                              title={guest.userId ? "사용자 계정 삭제" : "예약 정보 삭제"}
                              disabled={false} // 모든 고객 삭제 가능
                              onClick={() => handleDeleteClick(guest)}
                            >
                              <TrashIcon />
                            </IconButton>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        {/* VIP 고객 현황 */}
        <Card>
          <CardContent>
            <Typography variant="h6" component="h2" gutterBottom>
              VIP 등급별 현황
            </Typography>
            <TableContainer component={Paper} sx={{ mt: 2 }}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>VIP 등급</TableCell>
                    <TableCell>고객 수</TableCell>
                    <TableCell>총 투숙</TableCell>
                    <TableCell>총 매출</TableCell>
                    <TableCell>평균 매출</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {['Platinum', 'Gold', 'Silver', 'Bronze'].map(level => {
                    const levelGuests = guestsWithVip.filter(g => g.vipLevel === level)
                    const totalStays = levelGuests.reduce((sum, g) => sum + (g.totalReservations || 0), 0)
                    const totalSpent = levelGuests.reduce((sum, g) => sum + (g.totalSpent || 0), 0)
                    const avgSpent = levelGuests.length > 0 ? totalSpent / levelGuests.length : 0

                    return (
                      <TableRow key={level}>
                        <TableCell>
                          <Chip
                            label={level}
                            size="small"
                            sx={{
                              backgroundColor: getVipLevelColor(level) + '20',
                              color: getVipLevelColor(level),
                              border: `1px solid ${getVipLevelColor(level)}40`,
                              fontWeight: 'bold'
                            }}
                          />
                        </TableCell>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                            {levelGuests.length}명
                          </Typography>
                        </TableCell>
                        <TableCell>{totalStays}회</TableCell>
                        <TableCell>₩{totalSpent.toLocaleString()}</TableCell>
                        <TableCell>₩{Math.round(avgSpent).toLocaleString()}</TableCell>
                      </TableRow>
                    )
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>

        {/* 수정 다이얼로그 */}
        <Dialog open={editDialogOpen} onClose={() => setEditDialogOpen(false)} maxWidth="sm" fullWidth>
          <DialogTitle>고객 정보 수정</DialogTitle>
          <DialogContent>
            <Box sx={{ pt: 2 }}>
              <TextField
                fullWidth
                label="고객명"
                value={editFormData.name}
                onChange={(e) => setEditFormData(prev => ({ ...prev, name: e.target.value }))}
                margin="normal"
              />
              <TextField
                fullWidth
                label="이메일"
                value={editFormData.email}
                onChange={(e) => setEditFormData(prev => ({ ...prev, email: e.target.value }))}
                margin="normal"
                type="email"
              />
              <TextField
                fullWidth
                label="전화번호"
                value={editFormData.phone}
                onChange={(e) => setEditFormData(prev => ({ ...prev, phone: e.target.value }))}
                margin="normal"
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setEditDialogOpen(false)}>취소</Button>
            <Button onClick={handleUpdateGuest} variant="contained">수정</Button>
          </DialogActions>
        </Dialog>

        {/* 삭제 확인 다이얼로그 */}
        <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)}>
          <DialogTitle>고객 삭제 확인</DialogTitle>
          <DialogContent>
            <Typography>
              정말로 <strong>{selectedGuest?.name}</strong> 고객을 삭제하시겠습니까?
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {selectedGuest?.userId
                ? "사용자 계정과 모든 예약 정보가 삭제됩니다."
                : "이 고객의 모든 예약 정보가 삭제됩니다. (회원가입하지 않은 고객)"
              }
            </Typography>
            <Typography variant="body2" color="error" sx={{ mt: 1, fontWeight: 'bold' }}>
              이 작업은 되돌릴 수 없습니다.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setDeleteDialogOpen(false)}>취소</Button>
            <Button onClick={handleDeleteGuest} variant="contained" color="error">삭제</Button>
          </DialogActions>
        </Dialog>
      </Container>
    </Box>
  )
}

export default Guests
