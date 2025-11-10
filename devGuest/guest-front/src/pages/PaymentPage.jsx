
import { useLocation } from "react-router-dom";

const PaymentPage = () => {
  const { state } = useLocation();
  const reservation = state;

  const handlePayment = async () => {
    const response = await PortOne.requestPayment({
      storeId: "스토어ID",
      channelKey: "채널키",
      paymentId: "order_" + new Date().getTime(),
      orderName: `${reservation.roomType} 예약`,
      totalAmount: reservation.totalPrice,
      currency: "KRW",
      payMethod: "CARD",
      customer: {
        fullName: reservation.guestName,
        phoneNumber: reservation.guestPhone,
        email: reservation.email,
      },
    });

    if (response.code) {
      alert("결제 실패: " + response.message);
    } else {
      alert("결제 성공!");
      console.log("결제 성공:", response);
      // TODO: 성공 시 예약 확정 API 호출
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h2>결제 페이지</h2>
      <p>객실: {reservation.roomType}</p>
      <p>체크인: {reservation.checkIn}</p>
      <p>체크아웃: {reservation.checkOut}</p>
      <p>총 금액: {reservation.totalPrice}원</p>
      <button onClick={handlePayment}>결제 진행</button>
    </div>
  );
};

export default PaymentPage;
