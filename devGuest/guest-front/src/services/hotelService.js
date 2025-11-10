import { apiGet, apiPost, apiPut, apiDelete } from './api';

// 대시보드 관련 서비스
export const dashboardService = {
  // 대시보드 통계 데이터 가져오기
  getStats: async () => {
    try {
      return await apiGet('/admin/dashboard/stats');
    } catch (error) {
      console.error('Failed to fetch dashboard stats:', error);
      // 에러 시 더미 데이터 반환
      return {
        data: {
          totalRooms: 120,
          availableRooms: 85,
          occupiedRooms: 35,
          occupancyRate: 29,
          totalGuests: 87,
          totalReservations: 156,
          confirmedReservations: 142
        }
      };
    }
  },

  // 오늘의 활동 데이터 가져오기
  getTodayActivities: async () => {
    try {
      return await apiGet('/admin/dashboard/today-activities');
    } catch (error) {
      console.error('Failed to fetch today activities:', error);
      // 에러 시 더미 데이터 반환
      return {
        data: {
          checkIns: [
            {
              guestName: '김철수',
              roomNumber: '101'
            },
            {
              guestName: '이영희',
              roomNumber: '205'
            }
          ],
          checkOuts: [
            {
              guestName: '박민수',
              roomNumber: '312'
            }
          ]
        }
      };
    }
  },

  // 객실 상태 요약 가져오기
  getRoomStatusSummary: async () => {
    try {
      return await apiGet('/admin/dashboard/room-status');
    } catch (error) {
      console.error('Failed to fetch room status summary:', error);
      // 에러 시 더미 데이터 반환
      return {
        data: {
          'AVAILABLE': 85,
          'OCCUPIED': 35,
          'BOOKED': 0,
          'MAINTENANCE': 0
        }
      };
    }
  },

  // 기간별 통계 데이터 가져오기
  getPeriodStats: async (period) => {
    try {
      // 백엔드 API 엔드포인트. 예: /admin/dashboard/stats/periodical?period=weekly
      return await apiGet(`/admin/dashboard/stats/periodical?period=${period}`);
    } catch (error) {
      console.error(`기간별 통계 데이터(${period}) 로드 실패:`, error);
      // 에러 발생 시 기간별 더미 데이터 반환
      const dummyData = {
        daily: { totalRevenue: 1250000, totalReservations: 12, averageDailyRate: 1250000, occupancyRate: 88 },
        weekly: { totalRevenue: 7890000, totalReservations: 65, averageDailyRate: 1127143, occupancyRate: 84 },
        monthly: { totalRevenue: 31200000, totalReservations: 250, averageDailyRate: 1040000, occupancyRate: 82 },
        yearly: { totalRevenue: 350000000, totalReservations: 2800, averageDailyRate: 958904, occupancyRate: 78 }
      };
      // 요청된 기간에 맞는 더미 데이터를 반환하고, 없으면 기본값을 반환합니다.
      const data = dummyData[period] || { totalRevenue: 0, totalReservations: 0, averageDailyRate: 0, occupancyRate: 0 };
      return {
        data: data
      };
    }
  }
};

// 객실 관련 서비스
export const roomService = {
  // 모든 객실 가져오기
  getAllRooms: async () => {
    try {
      // 실제 API 호출: return apiGet('/rooms');
      // 더미 데이터 반환
      return {
        data: generateDummyRooms()
      };
    } catch (error) {
      console.error('Failed to fetch rooms:', error);
      throw error;
    }
  },

  // 객실 생성
  createRoom: async (roomData) => {
    try {
      // return apiPost('/rooms', roomData);
      console.log('Creating room:', roomData);
      return { data: { ...roomData, id: Date.now() } };
    } catch (error) {
      console.error('Failed to create room:', error);
      throw error;
    }
  },

  // 객실 업데이트
  updateRoom: async (roomId, roomData) => {
    try {
      // return apiPut(`/rooms/${roomId}`, roomData);
      console.log('Updating room:', roomId, roomData);
      return { data: { ...roomData, id: roomId } };
    } catch (error) {
      console.error('Failed to update room:', error);
      throw error;
    }
  },

  // 객실 상태 변경
  updateRoomStatus: async (roomId, status) => {
    try {
      // return apiPut(`/rooms/${roomId}/status`, { status });
      console.log('Updating room status:', roomId, status);
      return { data: { id: roomId, status } };
    } catch (error) {
      console.error('Failed to update room status:', error);
      throw error;
    }
  },

  // 객실 삭제
  deleteRoom: async (roomId) => {
    try {
      // return apiDelete(`/rooms/${roomId}`);
      console.log('Deleting room:', roomId);
      return { success: true };
    } catch (error) {
      console.error('Failed to delete room:', error);
      throw error;
    }
  }
};

// 고객 관련 서비스
export const guestService = {
  // 모든 고객 가져오기 (예약 정보를 기반으로)
  getAllGuests: async () => {
    try {
      // 모든 예약 정보와 사용자 정보를 가져옴
      const [reservationsResponse, usersResponse] = await Promise.all([
        apiGet('/reservations/admin/all'),
        apiGet('/users/admin/all')
      ]);

      const reservations = reservationsResponse || [];
      const users = usersResponse?.data || [];

      console.log('Reservations:', reservations);
      console.log('Users:', users);

      // 사용자 정보를 맵으로 변환 (여러 필드로 매핑)
      const usersMap = new Map();
      const usersByNameMap = new Map();
      const usersByPhoneMap = new Map();
      const usersByEmailMap = new Map();

      users.forEach(user => {
        if (user.username) {
          usersMap.set(user.username, user);
        }
        if (user.name) {
          usersByNameMap.set(user.name, user);
        }
        if (user.phone) {
          usersByPhoneMap.set(user.phone, user);
        }
        if (user.email) {
          usersByEmailMap.set(user.email, user);
        }
      });

      // 고객별로 예약 정보를 그룹화하고 고객 정보 생성
      const guestsMap = new Map();

      reservations.forEach(reservation => {
        const guestKey = reservation.guestName || `Unknown-${reservation.id}`;

        if (!guestsMap.has(guestKey)) {
          // 사용자 정보 찾기 (여러 방법으로 시도)
          let userInfo = null;

          // 1. username으로 찾기
          if (reservation.username) {
            userInfo = usersMap.get(reservation.username);
          }

          // 2. guestName으로 찾기
          if (!userInfo && reservation.guestName) {
            userInfo = usersByNameMap.get(reservation.guestName);
          }

          // 3. guestPhone으로 찾기
          if (!userInfo && reservation.guestPhone) {
            userInfo = usersByPhoneMap.get(reservation.guestPhone);
          }

          // 4. 예약 정보에 userId가 직접 있는 경우
          if (!userInfo && reservation.userId) {
            userInfo = users.find(user => user.id === reservation.userId);
          }

          // 5. 기본값 설정
          if (!userInfo) {
            userInfo = {};
            console.warn('사용자 정보를 찾을 수 없습니다:', {
              guestName: reservation.guestName,
              guestPhone: reservation.guestPhone,
              username: reservation.username,
              reservationId: reservation.id
            });
          }

          console.log('Guest key:', guestKey, 'User info found:', !!userInfo.id, userInfo);

          // 새로운 고객 정보 생성
          guestsMap.set(guestKey, {
            id: guestKey,
            userId: userInfo.id || null, // null로 설정하여 undefined 방지
            name: reservation.guestName || userInfo.name || 'Unknown',
            phone: reservation.guestPhone || userInfo.phone || 'N/A',
            email: userInfo.email || 'N/A',
            username: reservation.username || userInfo.username || 'N/A',
            totalReservations: 0,
            currentReservation: null,
            lastVisit: null,
            reservations: [],
            status: 'Active'
          });
        }

        const guest = guestsMap.get(guestKey);
        guest.totalReservations += 1;
        guest.reservations.push(reservation);

        // 현재 체크인 중인 예약 찾기
        if (reservation.status === 'CHECKED_IN') {
          guest.currentReservation = {
            roomNumber: reservation.roomNumber,
            checkIn: reservation.checkIn,
            checkOut: reservation.checkOut,
            reservationNumber: reservation.reservationNumber || `RSV-${reservation.id}`
          };
        }

        // 가장 최근 방문일 업데이트
        if (!guest.lastVisit || new Date(reservation.checkIn) > new Date(guest.lastVisit)) {
          guest.lastVisit = reservation.checkIn;
        }
      });

      return { data: Array.from(guestsMap.values()) };
    } catch (error) {
      console.error('Failed to fetch guests:', error);
      throw error;
    }
  },  // 고객 생성
  createGuest: async (guestData) => {
    try {
      // return apiPost('/guests', guestData);
      return { data: { ...guestData, id: Date.now() } };
    } catch (error) {
      console.error('Failed to create guest:', error);
      throw error;
    }
  },

  // 고객 수정 (관리자용)
  updateGuest: async (userId, userData) => {
    try {
      return await apiPut(`/users/admin/${userId}`, userData);
    } catch (error) {
      console.error('Failed to update guest:', error);
      throw error;
    }
  },

  // 고객 삭제 (관리자용)
  deleteGuest: async (userId) => {
    try {
      return await apiDelete(`/users/admin/${userId}`);
    } catch (error) {
      console.error('Failed to delete guest:', error);
      throw error;
    }
  },

  // 고객명으로 예약 삭제 (사용자 계정이 없는 고객용)
  deleteGuestByName: async (guestName) => {
    try {
      return await apiDelete(`/reservations/admin/guest/${encodeURIComponent(guestName)}`);
    } catch (error) {
      console.error('Failed to delete guest by name:', error);
      throw error;
    }
  },

  // 모든 사용자 정보 조회 (관리자용)
  getAllUsers: async () => {
    try {
      return await apiGet('/users/admin/all');
    } catch (error) {
      console.error('Failed to fetch users:', error);
      throw error;
    }
  }
};

// 예약 관련 서비스
export const reservationService = {
  // 모든 예약 가져오기 (관리자용)
  getAllReservations: async () => {
    try {
      return apiGet('/reservations/admin/all');
    } catch (error) {
      console.error('Failed to fetch reservations:', error);
      throw error;
    }
  },

  // 예약 생성
  createReservation: async (reservationData) => {
    try {
      return apiPost('/reservations', reservationData);
    } catch (error) {
      console.error('Failed to create reservation:', error);
      throw error;
    }
  },

  // 예약 업데이트
  updateReservation: async (reservationId, reservationData) => {
    try {
      return apiPut(`/reservations/${reservationId}`, reservationData);
    } catch (error) {
      console.error('Failed to update reservation:', error);
      throw error;
    }
  },

  // 예약 취소
  cancelReservation: async (reservationId) => {
    try {
      return apiPut(`/reservations/${reservationId}/status?status=CANCELLED`);
    } catch (error) {
      console.error('Failed to cancel reservation:', error);
      throw error;
    }
  },

  // 사용자별 예약 목록 조회
  getUserReservations: async (userId) => {
    try {
      return apiGet(`/reservations/user/${userId}`);
    } catch (error) {
      console.error('Failed to fetch user reservations:', error);
      throw error;
    }
  },

  // 현재 로그인한 사용자의 예약 목록 조회
  getMyReservations: async () => {
    try {
      return apiGet('/reservations/my');
    } catch (error) {
      console.error('Failed to fetch my reservations:', error);
      throw error;
    }
  }
};

// 인증 관련 서비스
export const authService = {
  // 회원가입
  register: async (userData) => {
    try {
      // 실제 Spring Boot API 호출
      return apiPost('/auth/register', {
        username: userData.username,
        password: userData.password,
        email: userData.email,
        name: userData.name,
        phone: userData.phone
      });
    } catch (error) {
      console.error('Failed to register user:', error);

      // 개발 중에는 더미 응답 반환
      if (process.env.NODE_ENV === 'development') {
        console.log('Using dummy response for registration:', userData);
        return {
          data: {
            id: Date.now(),
            username: userData.username,
            email: userData.email,
            name: userData.name,
            phone: userData.phone,
            enabled: true,
            roles: ['ROLE_USER']
          },
          message: '회원가입이 완료되었습니다.'
        };
      }
      throw error;
    }
  },

  // 로그인
  login: async (credentials) => {
    try {
      // 실제 Spring Boot API 호출
      return apiPost('/auth/login', {
        username: credentials.username,
        password: credentials.password
      });
    } catch (error) {
      console.error('Failed to login:', error);

      // 개발 중에는 더미 로그인 로직
      if (process.env.NODE_ENV === 'development') {
        console.log('Using dummy response for login:', credentials);

        if (credentials.username === 'admin' && credentials.password === 'admin') {
          return {
            data: {
              user: {
                id: 1,
                username: 'admin',
                name: '관리자',
                email: 'admin@test.com',
                role: 'ADMIN'
              },
              token: 'admin-jwt-token'
            }
          };
        } else {
          throw new Error('아이디 또는 비밀번호가 잘못되었습니다.');
        }
      }
      throw error;
    }
  },

  // 사용자명 중복 확인
  checkUsername: async (username) => {
    try {
      // 실제 Spring Boot API 호출
      return apiGet(`/auth/check-username?username=${encodeURIComponent(username)}`);
    } catch (error) {
      console.error('Failed to check username:', error);

      // 개발 중에는 더미 중복 확인
      if (process.env.NODE_ENV === 'development') {
        console.log('Using dummy response for username check:', username);
        const existingUsernames = ['admin', 'customer', 'test', 'user'];
        const isAvailable = !existingUsernames.includes(username.toLowerCase());

        return {
          data: {
            available: isAvailable
          }
        };
      }
      throw error;
    }
  },

  // 이메일 중복 확인
  checkEmail: async (email) => {
    try {
      // 실제 Spring Boot API 호출
      return apiGet(`/auth/check-email?email=${encodeURIComponent(email)}`);
    } catch (error) {
      console.error('Failed to check email:', error);

      // 개발 중에는 더미 중복 확인
      if (process.env.NODE_ENV === 'development') {
        console.log('Using dummy response for email check:', email);
        const existingEmails = ['admin@test.com', 'customer@test.com'];
        const isAvailable = !existingEmails.includes(email.toLowerCase());

        return {
          data: {
            available: isAvailable
          }
        };
      }
      throw error;
    }
  },

  // 비밀번호 찾기
  findPassword: async (data) => {
    try {
      // data가 객체인 경우 ({ email, name })와 이전 방식 (email만) 모두 지원
      const requestData = typeof data === 'string' ? { email: data } : data;
      return apiPost('/auth/find-password', requestData);
    } catch (error) {
      console.error('Failed to find password:', error);
      throw error;
    }
  }
};

// 사용자 관련 서비스
export const userService = {
  // 사용자 프로필 조회
  getProfile: async () => {
    try {
      return apiGet('/users/profile');
    } catch (error) {
      console.error('Failed to get user profile:', error);
      throw error;
    }
  },

  // 사용자 프로필 수정
  updateProfile: async (profileData) => {
    try {
      return apiPut('/users/profile', {
        name: profileData.name,
        email: profileData.email,
        phone: profileData.phone
      });
    } catch (error) {
      console.error('Failed to update profile:', error);
      throw error;
    }
  },

  // 비밀번호 변경
  changePassword: async (passwordData) => {
    try {
      return apiPut('/users/password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
        confirmPassword: passwordData.confirmPassword
      });
    } catch (error) {
      console.error('Failed to change password:', error);
      throw error;
    }
  },

  // 회원 탈퇴
  deleteAccount: async (requestData) => {
    try {
      return apiDelete('/users/account', requestData);
    } catch (error) {
      console.error('Failed to delete account:', error);
      throw error;
    }
  },

  // 회원 탈퇴 취소
  cancelAccountDeletion: async (requestData) => {
    try {
      return apiPost('/users/account/cancel-deletion', requestData);
    } catch (error) {
      console.error('Failed to cancel account deletion:', error);
      throw error;
    }
  },

  // 경고 조회 (페이징/검색)
  // (수정) 사용자별 경고 조회 (페이지네이션 지원)
  getWarningsPaged: async ({ page = 0, size = 5, searchTerm = '', username }) => {
    try {
      // 사용자명을 URL에 포함하여 특정 사용자의 경고만 가져오도록 수정
      return await apiGet(`/users/${encodeURIComponent(username)}/warnings?page=${page}&size=${size}&search=${encodeURIComponent(searchTerm)}`);
    } catch (error) {
      console.error('Failed to fetch paged warnings:', error);
      // 개발 중 더미 데이터 반환
      if (process.env.NODE_ENV === 'development') {
        const allWarnings = [
          { id: 1, message: '서비스 이용 약관 위반이 감지되었습니다. 확인 바랍니다.', createdAt: '2025-10-20T10:00:00', isRead: false },
          { id: 2, message: '과도한 예약 취소 기록이 확인되었습니다. 주의가 필요합니다.', createdAt: '2025-10-18T15:30:00', isRead: false },
          { id: 3, message: '결제 정보 확인이 필요합니다. 등록된 카드를 확인해주세요.', createdAt: '2025-10-15T11:20:00', isRead: true },
          { id: 4, message: '계정 보안 강화를 위해 비밀번호 변경을 권장합니다.', createdAt: '2025-10-12T09:00:00', isRead: false },
          { id: 5, message: '프로필 정보가 오랫동안 업데이트되지 않았습니다.', createdAt: '2025-10-10T14:45:00', isRead: true },
          { id: 6, message: '새로운 로그인 위치가 감지되었습니다: Suwon-si, Gyeonggi-do', createdAt: '2025-10-08T20:10:00', isRead: false },
          { id: 7, message: 'VIP 등급 혜택이 적용되었습니다. 자세한 내용은 공지사항을 확인하세요.', createdAt: '2025-10-05T18:00:00', isRead: true },
        ];
        const filtered = allWarnings.filter(w => w.message.includes(searchTerm));
        const pageContent = filtered.slice(page * size, (page + 1) * size);
        return {
          data: {
            content: pageContent,
            totalPages: Math.ceil(filtered.length / size),
            number: page,
            totalElements: filtered.length,
          }
        };
      }
      throw error;
    }
  },
  
  // (신규) 경고 삭제 함수 추가
  deleteWarning: async ({ username, warningId }) => {
    try {
        return await apiDelete(`/users/${encodeURIComponent(username)}/warnings/${warningId}`);
    } catch (error) {
        console.error(`Failed to delete warning ${warningId}:`, error);
        throw error;
    }
  },

  // 경고 읽음 처리
  markWarningRead: async (warningId) => {
    try {
      return await apiPut(`/users/warnings/${warningId}/read`);
    } catch (error) {
      console.error(`Failed to mark warning ${warningId} as read:`, error);
      // 개발 중 더미 응답
      if (process.env.NODE_ENV === 'development') {
        return { data: { id: warningId, isRead: true, message: '성공적으로 읽음 처리되었습니다.' } };
      }
      throw error;
    }
  }
};

// 알림 관련 서비스 (공지/알림)
export const notificationService = {
	// 사용자의 알림 목록 조회 (개인 + 전체 공지 합쳐서 반환)
	getNotificationsPaged: async ({ page = 0, size = 10, searchTerm = '', username }) => {
		try {
			// 서버가 합쳐서 반환하도록 설계되어 있음
			return await apiGet(`/users/${encodeURIComponent(username)}/notifications?page=${page}&size=${size}&search=${encodeURIComponent(searchTerm)}`);
		} catch (error) {
			console.error('Failed to fetch notifications:', error);
			if (process.env.NODE_ENV === 'development') {
				const all = [
					{ id: 101, title: '서비스 점검 안내', message: '내일 02:00 ~ 03:00에 서비스 점검이 있습니다.', createdAt: '2025-10-20T02:00:00', isRead: false },
					{ id: 102, title: '프로모션', message: '주말 특가를 확인하세요.', createdAt: '2025-10-18T12:00:00', isRead: true }
				];
				const filtered = all.filter(n => n.title.includes(searchTerm) || n.message.includes(searchTerm));
				const pageContent = filtered.slice(page * size, (page + 1) * size);
				return { data: { content: pageContent, totalPages: Math.ceil(filtered.length / size), number: page, totalElements: filtered.length } };
			}
			throw error;
		}
	},

	markNotificationRead: async ({ username, notificationId }) => {
		try {
			return await apiPut(`/users/${encodeURIComponent(username)}/notifications/${notificationId}/read`);
		} catch (error) {
			console.error('Failed to mark notification read:', error);
			if (process.env.NODE_ENV === 'development') return { data: { id: notificationId, isRead: true } };
			throw error;
		}
	},

	// (신규) 선택된 알림 일괄 읽음 처리
	bulkMarkNotificationsRead: async ({ username, ids }) => {
		try {
			return await apiPut(`/users/${encodeURIComponent(username)}/notifications/bulk-read`, ids);
		} catch (error) {
			console.error('Failed to bulk mark notifications as read:', error);
			throw error;
		}
	},

	// (신규) 모든 알림 읽음 처리
	markAllNotificationsRead: async ({ username }) => {
		try {
			return await apiPut(`/users/${encodeURIComponent(username)}/notifications/all-read`);
		} catch (error) {
			console.error('Failed to mark all notifications as read:', error);
			throw error;
		}
	},

	// (신규) 알림 삭제 함수 추가
	deleteNotification: async ({ username, notificationId }) => {
		try {
			return await apiDelete(`/users/${encodeURIComponent(username)}/notifications/${notificationId}`);
		} catch (error) {
			console.error(`Failed to delete notification ${notificationId}:`, error);
			throw error;
		}
	},

	// (신규) 선택된 알림 일괄 삭제
	bulkDeleteNotifications: async ({ username, ids }) => {
		try {
			return await apiPost(`/users/${encodeURIComponent(username)}/notifications/bulk-delete`, ids);
		} catch (error) {
			console.error('Failed to bulk delete notifications:', error);
			throw error;
		}
	},

	// (신규) 해당 사용자의 모든 개인 알림 삭제
	clearAllNotifications: async ({ username }) => {
		try {
			return await apiDelete(`/users/${encodeURIComponent(username)}/notifications`);
		} catch (error) {
			console.error('Failed to clear all notifications:', error);
			throw error;
		}
	}
};

// 더미 객실 데이터 생성 함수
const generateDummyRooms = () => {
  const rooms = [];
  const roomTypes = ['SINGLE', 'DOUBLE', 'SUITE', 'DELUXE'];
  const statuses = ['AVAILABLE', 'OCCUPIED', 'MAINTENANCE', 'CLEANING'];
  const prices = { SINGLE: 80000, DOUBLE: 120000, SUITE: 200000, DELUXE: 150000 };
  const capacities = { SINGLE: 1, DOUBLE: 2, SUITE: 4, DELUXE: 3 };

  for (let floor = 1; floor <= 5; floor++) {
    for (let room = 1; room <= 24; room++) {
      const roomNumber = `${floor}${room.toString().padStart(2, '0')}`;
      const roomType = roomTypes[Math.floor(Math.random() * roomTypes.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];

      rooms.push({
        id: parseInt(roomNumber),
        roomNumber,
        roomType,
        status,
        price: prices[roomType],
        capacity: capacities[roomType],
        description: `${roomType.toLowerCase()} 객실`,
        floor
      });
    }
  }

  return rooms;
};

export default {
  dashboard: dashboardService,
  room: roomService,
  guest: guestService,
  reservation: reservationService,
  auth: authService,
  user: userService
};

export const api = {
	notification: notificationService
};

// also add methods on userService to keep existing usage
userService.getNotificationsPaged = async ({ page = 0, size = 10, searchTerm = '', username }) => {
	return await notificationService.getNotificationsPaged({ page, size, searchTerm, username });
};

userService.markNotificationRead = async ({ username, notificationId }) => {
	return await notificationService.markNotificationRead({ username, notificationId });
};

// (신규) userService에서도 deleteNotification을 호출할 수 있도록 래퍼 함수 추가
userService.deleteNotification = async ({ username, notificationId }) => {
    return await notificationService.deleteNotification({ username, notificationId });
};

// (신규) userService에서도 bulkDeleteNotifications을 호출할 수 있도록 래퍼 함수 추가
userService.bulkDeleteNotifications = async ({ username, ids }) => {
    return await notificationService.bulkDeleteNotifications({ username, ids });
};

// (신규) userService에서도 clearAllNotifications을 호출할 수 있도록 래퍼 함수 추가
userService.clearAllNotifications = async ({ username }) => {
    return await notificationService.clearAllNotifications({ username });
};

// (신규) userService에서도 알림 일괄 읽음 처리를 호출할 수 있도록 래퍼 함수 추가
userService.bulkMarkNotificationsRead = async ({ username, ids }) => {
    return await notificationService.bulkMarkNotificationsRead({ username, ids });
};

// (신규) userService에서도 모든 알림 읽음 처리를 호출할 수 있도록 래퍼 함수 추가
userService.markAllNotificationsRead = async ({ username }) => {
    return await notificationService.markAllNotificationsRead({ username });
};

// (신규) userService에서 경고 일괄 삭제 함수 추가
userService.bulkDeleteWarnings = async ({ username, ids }) => {
    try {
        return await apiPost(`/users/${encodeURIComponent(username)}/warnings/bulk-delete`, ids);
    } catch (error) {
        console.error('Failed to bulk delete warnings:', error);
        throw error;
    }
};

// (신규) userService에서 모든 경고 삭제 함수 추가
userService.clearAllWarnings = async ({ username }) => {
    try {
        return await apiDelete(`/users/${encodeURIComponent(username)}/warnings`);
    } catch (error) {
        console.error('Failed to clear all warnings:', error);
        throw error;
    }
};

// 경고(Warning) 호출 간단 래퍼: MyPage에서 기존 코드가 userService.getWarnings()를 호출하므로
// 일관된 { data: [...] } 형태를 반환하도록 래핑합니다.
userService.getWarnings = async (username) => {
	try {
		if (!username) throw new Error('username required');
		const res = await apiGet(`/users/${encodeURIComponent(username)}/warnings?page=0&size=100`); // V2의 API 호출 방식 유지
		// backend returns a Page object { content: [...], totalPages, number }
		if (res && res.content) return { data: res.content };
		// or it might return an array
		if (Array.isArray(res)) return { data: res };
		// fallback
		return { data: [] };
	} catch (err) {
		console.error('userService.getWarnings failed', err);
		throw err;
	}
};
