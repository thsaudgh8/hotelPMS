package kr.or.hotelpms.hotel.service;

import java.time.format.DateTimeFormatter;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

import kr.or.hotelpms.hotel.model.Reservation;

@Service
public class EmailService {

    @Autowired
    private JavaMailSender javaMailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public void sendTemporaryPassword(String toEmail, String tempPassword) {
        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("[Dev Hotel] 임시 비밀번호 안내");
            message.setText("안녕하세요. Dev Hotel입니다.\n\n임시 비밀번호: " + tempPassword + "\n\n로그인 후 반드시 비밀번호를 변경해 주세요.");
            
            javaMailSender.send(message);
            System.out.println("이메일 전송 성공: " + toEmail);
        } catch (Exception ex) {
            System.err.println("이메일 전송 실패: " + ex.getMessage());
            throw new RuntimeException("이메일 전송에 실패했습니다.", ex);
        }
    }

    public void sendReservationConfirmation(String toEmail, String guestName, Reservation reservation) {
        try {
            DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy년 MM월 dd일");
            
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(fromEmail);
            message.setTo(toEmail);
            message.setSubject("[Dev Hotel] 예약 확인서");
            
            String emailContent = String.format(
                "안녕하세요, %s님.\nDev Hotel 예약이 완료되었습니다.\n\n" +
                "=== 예약 정보 ===\n" +
                "예약번호: RSV-%03d\n" +
                "예약자명: %s\n" +
                "객실 타입: %s\n" +
                "객실 번호: %s\n" +
                "체크인: %s\n" +
                "체크아웃: %s\n" +
                "투숙 인원: %d명\n" +
                "예약 상태: 확정\n\n" +
                "체크인 시간: 오후 3시 이후\n" +
                "체크아웃 시간: 오전 11시까지\n\n" +
                "감사합니다.\nDev Hotel 드림",
                guestName,
                reservation.getId(),
                reservation.getGuestName(),
                reservation.getRoom().getRoomType(),
                reservation.getRoom().getRoomNumber(),
                reservation.getCheckIn().format(formatter),
                reservation.getCheckOut().format(formatter),
                reservation.getPeople()
            );
            
            message.setText(emailContent);
            
            javaMailSender.send(message);
            System.out.println("예약 확인 이메일 전송 성공: " + toEmail);
        } catch (Exception ex) {
            System.err.println("예약 확인 이메일 전송 실패: " + ex.getMessage());
            throw new RuntimeException("예약 확인 이메일 전송에 실패했습니다.", ex);
        }
    }
}
