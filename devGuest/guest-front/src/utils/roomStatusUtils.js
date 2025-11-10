// 객실 상태 관련 공통 유틸리티

export const getRoomStatus = (room, reservationsByDate) => {
    // 선택된 날짜에 해당 객실의 예약 정보를 찾습니다.
    const reservation = reservationsByDate?.find(res => res.roomId === room.id);

    if (reservation) {
        // 예약 상태가 'CHECKIN'이면 '투숙중'으로 표시합니다.
        if (reservation.status === 'CHECKIN') {
            return 'OCCUPIED';
        }
        // 예약 상태가 'CHECKOUT'이 아니면 (예: 'RESERVED') '예약됨'으로 표시합니다.
        if (reservation.status !== 'CHECKOUT') {
            return 'BOOKED';
        }
    }
    // 예약이 없거나, 체크아웃 되었거나, 객실 자체의 상태가 'MAINTENANCE'가 아니면 '이용가능'으로 간주합니다.
    return room.status === 'MAINTENANCE' ? 'MAINTENANCE' : 'AVAILABLE';
};

export const getStatusInfo = (status) => {
    switch (status) {
        case 'AVAILABLE': return { label: '이용가능', color: '#2e7d32', bgColor: '#e8f5e8' }
        case 'BOOKED': return { label: '예약됨', color: '#1976d2', bgColor: '#e3f2fd' }
        case 'OCCUPIED': return { label: '투숙중', color: '#d32f2f', bgColor: '#ffebee' }
        case 'MAINTENANCE': return { label: '정비중', color: '#ed6c02', bgColor: '#fff3e0' }
        default: return { label: status, color: '#757575', bgColor: '#f5f5f5' }
    }
};

export const getStatusLabel = (status) => {
    const statusInfo = getStatusInfo(status);
    return statusInfo.label;
};

export const getRoomStatusColor = (status) => {
    const statusInfo = getStatusInfo(status);
    return { color: statusInfo.color, bgColor: statusInfo.bgColor };
};

export const calculateRoomStatusSummary = (rooms, reservationsByDate) => {
    // 모든 상태를 0으로 초기화
    const summary = {
        'AVAILABLE': 0,
        'BOOKED': 0,
        'OCCUPIED': 0,
        'MAINTENANCE': 0
    };

    // 실제 객실 데이터를 기반으로 상태 계산
    rooms.forEach(room => {
        const status = getRoomStatus(room, reservationsByDate);
        summary[status] = (summary[status] || 0) + 1;
    });

    // 정비중 객실을 점유율 분모에서 제외합니다 (유효 객실 수)
    const maintenanceCount = summary['MAINTENANCE'] || 0;
    const totalRooms = rooms.length;
    const effectiveRooms = Math.max(0, totalRooms - maintenanceCount);
    const occupied = summary['OCCUPIED'] || 0;
    const booked = summary['BOOKED'] || 0;
    // 점유율 기준: 투숙중 + 예약됨
    const occupancyRate = effectiveRooms > 0 ? Math.round(((occupied + booked) / effectiveRooms) * 100) : 0;

    return {
        ...summary,
        totalRooms,
        effectiveRooms,
        occupancyRate
    };
};

// 모든 상태를 순서대로 반환하는 함수
export const getAllRoomStatuses = () => {
    // UI에서 정비중 항목은 제거
    return ['AVAILABLE', 'BOOKED', 'OCCUPIED'];
};